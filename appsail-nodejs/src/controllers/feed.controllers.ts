import type { Request, Response } from "express";
import { Types } from "mongoose";
import { Feed } from "../models/feed.models";
import { Follow } from "../models/follow.models";
import { Post } from "../models/post.models";

const POST_LIFETIME = 24 * 60 * 60 * 1000;
const PUBLIC_USER_FIELDS = "username bio profilePicture";
const PUBLIC_POST_FIELDS =
  "owner content imageUrl parentPost likes createdAt updatedAt";

function activePostsFilter() {
  return { createdAt: { $gt: new Date(Date.now() - POST_LIFETIME) } };
}

export async function getPersonalizedFeed(req: Request, res: Response) {
  const userId = new Types.ObjectId(res.locals.userId);

  const page = Math.min(
    10000,
    Math.max(1, parseInt(String(req.query.page), 10) || 1),
  );

  const limit = Math.min(
    50,
    Math.max(1, parseInt(String(req.query.limit), 10) || 20),
  );

  const relationships = await Follow.find({ follower: userId })
    .select("following -_id")
    .lean();
  const allowedAuthors = [
    userId,
    ...relationships.map((relationship) => relationship.following),
  ];
  const filter = {
    user: userId,
    author: { $in: allowedAuthors },
    expiresAt: { $gt: new Date() },
  };
  const [entries, total] = await Promise.all([
    Feed.find(filter)
      .select("post createdAt")
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Feed.countDocuments(filter),
  ]);

  const postIds = entries.map((entry) => entry.post);
  const activePosts = await Post.find({
    _id: { $in: postIds },
    parentPost: null,
    ...activePostsFilter(),
  })
    .select(PUBLIC_POST_FIELDS)
    .populate("owner", PUBLIC_USER_FIELDS)
    .lean();
  const postById = new Map(activePosts.map((post) => [String(post._id), post]));
  const posts = postIds
    .map((postId) => postById.get(String(postId)))
    .filter((post): post is NonNullable<typeof post> => Boolean(post));
  const replyCounts = await Post.aggregate([
    {
      $match: {
        parentPost: { $in: posts.map((post) => post._id) },
        ...activePostsFilter(),
      },
    },
    { $group: { _id: "$parentPost", count: { $sum: 1 } } },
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
      isLiked: likes.some((id) => String(id) === String(userId)),
    };
  });

  res.status(200).json({
    posts: formattedPosts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  });
}
