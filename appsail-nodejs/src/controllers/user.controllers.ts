import type { Request, Response } from "express";
import { Types } from "mongoose";
import { User } from "../models/user.models";
import { Follow } from "../models/follow.models";
import { Post } from "../models/post.models";
import { Feed } from "../models/feed.models";
import { Notification } from "../models/notification.models";
import { deleteImage, uploadImage } from "../services/cloudinary.service";
import {
  addRecentPostsToFeed,
  removeAuthorFromFeed,
} from "../services/feed.service";

const PUBLIC_FIELDS = "username bio profilePicture createdAt";

const PRIVATE_FIELDS = "username email bio profilePicture createdAt updatedAt";

const EDITABLE_FIELDS = ["username", "bio"] as const;

export async function followUser(req: Request, res: Response) {
  const followerId = new Types.ObjectId(res.locals.userId);
  const target = await User.findOne({
    username: String(req.params.username).trim().toLowerCase(),
  }).select("_id");

  if (!target) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  if (target._id.equals(followerId)) {
    res.status(400).json({ message: "You cannot follow yourself" });
    return;
  }

  const result = await Follow.updateOne(
    { follower: followerId, following: target._id },
    { $setOnInsert: { follower: followerId, following: target._id } },
    { upsert: true },
  );
  if (result.upsertedCount > 0) {
    await Notification.create({
      recipient: target._id,
      actor: followerId,
      type: "follow",
    });
  }
  await addRecentPostsToFeed(followerId, target._id);

  res.status(200).json({ isFollowing: true });
}

export async function searchUsers(req: Request, res: Response) {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (query.length < 2) {
    res.status(200).json({ users: [] });
    return;
  }

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const filter: Record<string, unknown> = {
    username: { $regex: escapedQuery, $options: "i" },
  };
  const currentUserId = res.locals.userId;
  if (currentUserId && Types.ObjectId.isValid(currentUserId)) {
    filter._id = { $ne: new Types.ObjectId(currentUserId) };
  }
  const users = await User.find(filter)
    .select("username bio profilePicture")
    .sort({ username: 1 })
    .limit(20)
    .lean();
  const userIds = users.map((item) => item._id);
  const following = currentUserId
    ? await Follow.find({ follower: currentUserId, following: { $in: userIds } }).select("following").lean()
    : [];
  const followedIds = new Set(following.map((item) => String(item.following)));
  res.status(200).json({
    users: users.map((item) => ({ id: String(item._id), ...item, isFollowing: followedIds.has(String(item._id)) })),
  });
}

export async function unfollowUser(req: Request, res: Response) {
  const followerId = new Types.ObjectId(res.locals.userId);
  const target = await User.findOne({
    username: String(req.params.username).trim().toLowerCase(),
  }).select("_id");

  if (!target) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  await Follow.deleteOne({ follower: followerId, following: target._id });
  await removeAuthorFromFeed(followerId, target._id);

  res.status(200).json({ isFollowing: false });
}

// Pagination helper
function getPagination(req: Request) {
  const page = Math.max(1, parseInt(String(req.query.page), 10) || 1);

  const limit = Math.min(
    50,
    Math.max(1, parseInt(String(req.query.limit), 10) || 20),
  );

  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

export async function getMe(req: Request, res: Response) {
  const user = await User.findById(res.locals.userId).select(PRIVATE_FIELDS);

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  res.status(200).json({ user });
}

// Get public user profile
export async function getUserByUsername(req: Request, res: Response) {
  const user = await User.findOne({
    username: String(req.params.username).trim().toLowerCase(),
  }).select(PUBLIC_FIELDS);

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const currentUserId = res.locals.userId;

  const isOwnProfile = user._id.toString() === String(currentUserId);

  const [
    followersCount,
    followingCount,
    postsCount,
    repliesCount,
    followRelationship,
  ] = await Promise.all([
    Follow.countDocuments({
      following: user._id,
    }),

    Follow.countDocuments({
      follower: user._id,
    }),

    Post.countDocuments({
      owner: user._id,
      parentPost: null,
    }),

    Post.countDocuments({
      owner: user._id,
      parentPost: { $ne: null },
    }),

    currentUserId && !isOwnProfile
      ? Follow.exists({
          follower: currentUserId,
          following: user._id,
        })
      : Promise.resolve(null),
  ]);

  res.status(200).json({
    user,
    stats: {
      followersCount,
      followingCount,
      postsCount,
      repliesCount,
    },
    relationship: {
      isOwnProfile,
      isFollowing: Boolean(followRelationship),
    },
  });
}

// Update profile
export async function updateMyProfile(req: Request, res: Response) {
  const updates: Partial<Record<(typeof EDITABLE_FIELDS)[number], string>> = {};

  for (const field of EDITABLE_FIELDS) {
    const value = req.body?.[field];

    if (typeof value === "string") {
      updates[field] = value.trim();
    }
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({
      message: "Nothing to update",
    });
    return;
  }

  try {
    const user = await User.findByIdAndUpdate(
      res.locals.userId,
      { $set: updates },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).select(PRIVATE_FIELDS);

    if (!user) {
      res.status(404).json({
        message: "User not found",
      });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      res.status(409).json({
        message: "Username already taken",
      });
      return;
    }

    throw error;
  }
}

export async function updateMyProfilePicture(req: Request, res: Response) {
  if (!req.file) {
    res.status(400).json({ message: "Choose an image first" });
    return;
  }

  const user = await User.findById(res.locals.userId).select("username email bio profilePicture profilePicturePublicId createdAt updatedAt");
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const uploaded = await uploadImage(req.file, "profiles");
  const previousPublicId = user.profilePicturePublicId;
  user.profilePicture = uploaded.url;
  user.profilePicturePublicId = uploaded.publicId;
  try {
    await user.save();
  } catch (error) {
    await deleteImage(uploaded.publicId).catch(() => undefined);
    throw error;
  }
  if (previousPublicId) await deleteImage(previousPublicId).catch((error) => console.error("Could not remove replaced profile image:", error));

  res.status(200).json({ user: {
    id: String(user._id),
    username: user.username,
    email: user.email,
    bio: user.bio,
    profilePicture: user.profilePicture,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  } });
}

// Get user's followers
export async function getUserFollowers(req: Request, res: Response) {
  const user = await User.findOne({
    username: String(req.params.username).trim().toLowerCase(),
  }).select("_id");

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const { page, limit, skip } = getPagination(req);

  const [followers, total] = await Promise.all([
    Follow.find({ following: user._id })
      .populate("follower", PUBLIC_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Follow.countDocuments({
      following: user._id,
    }),
  ]);

  res.status(200).json({
    followers: followers.map((follow) => follow.follower),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  });
}

// Get users followed by a user
export async function getUserFollowing(req: Request, res: Response) {
  const user = await User.findOne({
    username: String(req.params.username).trim().toLowerCase(),
  }).select("_id");

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const { page, limit, skip } = getPagination(req);

  const [following, total] = await Promise.all([
    Follow.find({ follower: user._id })
      .populate("following", PUBLIC_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Follow.countDocuments({
      follower: user._id,
    }),
  ]);

  res.status(200).json({
    following: following.map((follow) => follow.following),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  });
}

export async function getUserPosts(req: Request, res: Response) {
  const user = await User.findOne({
    username: String(req.params.username).trim().toLowerCase(),
  }).select("_id");

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const { page, limit, skip } = getPagination(req);

  const filter = {
    owner: user._id,
    parentPost: null,
  };

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .select("-imagePublicId -__v")
      .populate("owner", PUBLIC_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Post.countDocuments(filter),
  ]);

  res.status(200).json({
    posts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  });
}

export async function getUserReplies(req: Request, res: Response) {
  const user = await User.findOne({
    username: String(req.params.username).trim().toLowerCase(),
  }).select("_id");

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  const { page, limit, skip } = getPagination(req);

  const filter = {
    owner: user._id,
    parentPost: { $ne: null },
  };

  const [replies, total] = await Promise.all([
    Post.find(filter)
      .select("-imagePublicId -__v")
      .populate("owner", PUBLIC_FIELDS)
      .populate({
        path: "parentPost",
        select: "owner content imageUrl createdAt",
        populate: {
          path: "owner",
          select: PUBLIC_FIELDS,
        },
      })
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Post.countDocuments(filter),
  ]);

  res.status(200).json({
    replies,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  });
}

// Delete authenticated user's account
export async function deleteMyAccount(req: Request, res: Response) {
  const userId = res.locals.userId;

  const user = await User.findById(userId).select("_id");

  if (!user) {
    res.status(404).json({
      message: "User not found",
    });
    return;
  }

  await Follow.deleteMany({
    $or: [{ follower: userId }, { following: userId }],
  });

  await Notification.deleteMany({ $or: [{ recipient: userId }, { actor: userId }] });

  await Feed.deleteMany({
    $or: [{ user: userId }, { author: userId }],
  });

  await Post.updateMany({ likes: userId }, { $pull: { likes: userId } });

  await Post.deleteMany({
    owner: userId,
  });

  await User.findByIdAndDelete(userId);

  res.clearCookie("access_token", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
  });

  res.status(204).end();
}
