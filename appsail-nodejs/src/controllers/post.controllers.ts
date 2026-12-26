import type { Request, Response } from "express";
import { Types } from "mongoose";
import { distributePost } from "../services/feed.service";
import { Feed } from "../models/feed.models";
import { Post } from "../models/post.models";
import { Notification } from "../models/notification.models";
import { deleteImage, uploadImage } from "../services/cloudinary.service";
import { enqueueFeedDistribution } from "../services/feed-queue.service";

const POST_LIFETIME = 24 * 60 * 60 * 1000;

const PUBLIC_USER_FIELDS = "username bio profilePicture";

const PUBLIC_POST_FIELDS =
  "owner content imageUrl parentPost likes createdAt updatedAt";

// Helpers
function activePostsFilter() {
  return {
    createdAt: {
      $gt: new Date(Date.now() - POST_LIFETIME),
    },
  };
}

function getPagination(req: Request) {
  const page = Math.min(
    10000,
    Math.max(1, parseInt(String(req.query.page), 10) || 1),
  );

  const limit = Math.min(
    50,
    Math.max(1, parseInt(String(req.query.limit), 10) || 20),
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

function paginationMeta(page: number, limit: number, total: number) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasMore: page * limit < total,
  };
}

// Create post
export async function createPost(req: Request, res: Response) {
  const userId = res.locals.userId;
  const content = typeof req.body?.content === "string" ? req.body.content : "";
  const image = req.file;

  if (!content.trim() && !image) {
    res.status(400).json({
      message: "Add text or an image to your post",
    });
    return;
  }

  if (content.trim().length > 3000) {
    res.status(400).json({
      message: "Post content cannot exceed 3000 characters",
    });
    return;
  }

  const uploadedImage = image ? await uploadImage(image, "posts") : null;
  let post;
  try {
    post = await Post.create({
      owner: userId,
      content: content.trim(),
      imageUrl: uploadedImage?.url ?? "",
      imagePublicId: uploadedImage?.publicId ?? "",
    });
    const queued = await enqueueFeedDistribution({
      postId: String(post._id),
      ownerId: String(post.owner),
      createdAt: post.createdAt.toISOString(),
    });
    if (!queued) await distributePost(post._id, post.owner, post.createdAt);
  } catch (error) {
    if (post) {
      await Feed.deleteMany({ post: post._id });
      await Post.findByIdAndDelete(post._id);
    }
    if (uploadedImage) await deleteImage(uploadedImage.publicId).catch(() => undefined);
    throw error;
  }

  const populatedPost = await Post.findById(post._id)
    .select(PUBLIC_POST_FIELDS)
    .populate("owner", PUBLIC_USER_FIELDS);

  res.status(201).json({
    message: "Post created successfully",
    post: populatedPost,
  });
}

// Get individual post
export async function getPostById(req: Request, res: Response) {
  const postId = String(req.params.postId);

  if (!Types.ObjectId.isValid(postId)) {
    res.status(400).json({
      message: "Invalid post ID",
    });
    return;
  }

  const post = await Post.findOne({
    _id: postId,
    ...activePostsFilter(),
  })
    .select(PUBLIC_POST_FIELDS)
    .populate("owner", PUBLIC_USER_FIELDS)
    .lean();

  if (!post) {
    res.status(404).json({
      message: "Post not found or expired",
    });
    return;
  }

  const repliesCount = await Post.countDocuments({
    parentPost: post._id,
    ...activePostsFilter(),
  });

  const currentUserId = res.locals.userId;

  const isLiked = Boolean(
    currentUserId &&
    post.likes.some((id) => String(id) === String(currentUserId)),
  );

  res.status(200).json({
    post,
    stats: {
      likesCount: post.likes.length,
      repliesCount,
    },
    relationship: {
      isLiked,
      isOwner: String(post.owner._id) === String(currentUserId),
    },
  });
}

// Get feed
export async function getFeed(req: Request, res: Response) {
  const { page, limit, skip } = getPagination(req);
  const currentUserId = res.locals.userId;

  const filter = {
    parentPost: null,
    ...activePostsFilter(),
  };

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .select(PUBLIC_POST_FIELDS)
      .populate("owner", PUBLIC_USER_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Post.countDocuments(filter),
  ]);

  const postIds = posts.map((post) => post._id);

  // Get reply counts for all posts in one query
  const replyCounts = await Post.aggregate([
    {
      $match: {
        parentPost: { $in: postIds },
        ...activePostsFilter(),
      },
    },
    {
      $group: {
        _id: "$parentPost",
        count: { $sum: 1 },
      },
    },
  ]);

  const replyCountMap = new Map(
    replyCounts.map((item) => [String(item._id), item.count]),
  );

  const formattedPosts = posts.map((post) => {
    const { likes, ...postData } = post;

    return {
      ...postData,
      likesCount: likes.length,
      repliesCount: replyCountMap.get(String(post._id)) ?? 0,
      isLiked: Boolean(
        currentUserId &&
        likes.some((id) => String(id) === String(currentUserId)),
      ),
    };
  });

  res.status(200).json({
    posts: formattedPosts,
    pagination: paginationMeta(page, limit, total),
  });
}

// Update post
export async function updatePost(req: Request, res: Response) {
  const userId = res.locals.userId;
  const postId = String(req.params.postId);
  const { content } = req.body ?? {};

  if (!Types.ObjectId.isValid(postId)) {
    res.status(400).json({
      message: "Invalid post ID",
    });
    return;
  }

  if (typeof content !== "string" || !content.trim()) {
    res.status(400).json({
      message: "Post content is required",
    });
    return;
  }

  if (content.trim().length > 3000) {
    res.status(400).json({
      message: "Post content cannot exceed 3000 characters",
    });
    return;
  }

  const post = await Post.findOneAndUpdate(
    {
      _id: postId,
      owner: userId,
      ...activePostsFilter(),
    },
    {
      $set: {
        content: content.trim(),
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .select(PUBLIC_POST_FIELDS)
    .populate("owner", PUBLIC_USER_FIELDS);

  if (!post) {
    res.status(404).json({
      message: "Post not found or not owned by you",
    });
    return;
  }

  res.status(200).json({
    message: "Post updated successfully",
    post,
  });
}

// Delete post and nested replies
export async function deletePost(req: Request, res: Response) {
  const userId = res.locals.userId;
  const postId = String(req.params.postId);

  if (!Types.ObjectId.isValid(postId)) {
    res.status(400).json({
      message: "Invalid post ID",
    });
    return;
  }

  const post = await Post.findOne({
    _id: postId,
    owner: userId,
  }).select("_id");

  if (!post) {
    res.status(404).json({
      message: "Post not found or not owned by you",
    });
    return;
  }

  const idsToDelete: Types.ObjectId[] = [post._id];
  const visited = new Set<string>([String(post._id)]);

  let currentLevel: Types.ObjectId[] = [post._id];

  // Find descendants level by level
  while (currentLevel.length > 0) {
    const children = await Post.find({
      parentPost: { $in: currentLevel },
    })
      .select("_id")
      .lean();

    currentLevel = [];

    for (const child of children) {
      const id = String(child._id);

      if (visited.has(id)) continue;

      visited.add(id);
      idsToDelete.push(child._id);
      currentLevel.push(child._id);
    }
  }

  const postsToDelete = await Post.find({ _id: { $in: idsToDelete } }).select("imagePublicId").lean();
  await Post.deleteMany({
    _id: { $in: idsToDelete },
  });

  await Feed.deleteMany({ post: { $in: idsToDelete } });
  await Promise.allSettled(postsToDelete.map((item) => item.imagePublicId ? deleteImage(item.imagePublicId) : Promise.resolve()));

  res.status(200).json({
    message: "Post and its replies deleted successfully",
    deletedCount: idsToDelete.length,
  });
}

// Create reply
export async function createReply(req: Request, res: Response) {
  const userId = res.locals.userId;
  const postId = String(req.params.postId);
  const { content } = req.body ?? {};

  if (!Types.ObjectId.isValid(postId)) {
    res.status(400).json({
      message: "Invalid post ID",
    });
    return;
  }

  if (typeof content !== "string" || !content.trim()) {
    res.status(400).json({
      message: "Reply content is required",
    });
    return;
  }

  if (content.trim().length > 3000) {
    res.status(400).json({
      message: "Reply cannot exceed 3000 characters",
    });
    return;
  }

  const parentPost = await Post.findOne({
    _id: postId,
    ...activePostsFilter(),
  }).select("_id owner");

  if (!parentPost) {
    res.status(404).json({
      message: "Parent post not found or expired",
    });
    return;
  }

  const reply = await Post.create({
    owner: userId,
    content: content.trim(),
    parentPost: parentPost._id,
  });

  if (String(parentPost.owner) !== String(userId)) {
    await Notification.create({
      recipient: parentPost.owner,
      actor: userId,
      type: "reply",
      post: parentPost._id,
    });
  }

  const populatedReply = await Post.findById(reply._id)
    .select(PUBLIC_POST_FIELDS)
    .populate("owner", PUBLIC_USER_FIELDS);

  res.status(201).json({
    message: "Reply created successfully",
    reply: populatedReply,
  });
}

// Get post replies
export async function getPostReplies(req: Request, res: Response) {
  const postId = String(req.params.postId);
  const { page, limit, skip } = getPagination(req);

  if (!Types.ObjectId.isValid(postId)) {
    res.status(400).json({
      message: "Invalid post ID",
    });
    return;
  }

  const parentPost = await Post.exists({
    _id: postId,
    ...activePostsFilter(),
  });

  if (!parentPost) {
    res.status(404).json({
      message: "Post not found or expired",
    });
    return;
  }

  const filter = {
    parentPost: postId,
    ...activePostsFilter(),
  };

  const [replies, total] = await Promise.all([
    Post.find(filter)
      .select(PUBLIC_POST_FIELDS)
      .populate("owner", PUBLIC_USER_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Post.countDocuments(filter),
  ]);

  res.status(200).json({
    replies,
    pagination: paginationMeta(page, limit, total),
  });
}

// Toggle like
export async function toggleLike(req: Request, res: Response) {
  const userId = new Types.ObjectId(res.locals.userId);
  const postId = String(req.params.postId);

  if (!Types.ObjectId.isValid(postId)) {
    res.status(400).json({
      message: "Invalid post ID",
    });
    return;
  }

  // Atomic update using an aggregation pipeline
  const post = await Post.findOneAndUpdate(
    {
      _id: postId,
      ...activePostsFilter(),
    },
    [
      {
        $set: {
          likes: {
            $cond: [
              {
                $in: [userId, { $ifNull: ["$likes", []] }],
              },
              {
                $filter: {
                  input: "$likes",
                  as: "like",
                  cond: {
                    $ne: ["$$like", userId],
                  },
                },
              },
              {
                $concatArrays: [{ $ifNull: ["$likes", []] }, [userId]],
              },
            ],
          },
        },
      },
    ],
    {
      returnDocument: "after",
      updatePipeline: true,
    },
  ).select("likes owner");

  if (!post) {
    res.status(404).json({
      message: "Post not found or expired",
    });
    return;
  }

  const isLiked = post.likes.some((id) => String(id) === String(userId));

  if (isLiked && String(post.owner) !== String(userId)) {
    await Notification.create({
      recipient: post.owner,
      actor: userId,
      type: "like",
      post: postId,
    });
  }

  res.status(200).json({
    message: isLiked ? "Post liked" : "Post unliked",
    isLiked,
    likesCount: post.likes.length,
  });
}
