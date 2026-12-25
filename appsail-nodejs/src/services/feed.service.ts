import { Types } from "mongoose";
import { Follow } from "../models/follow.models";
import { Feed } from "../models/feed.models";
import { Post } from "../models/post.models";

const POST_LIFETIME = 24 * 60 * 60 * 1000;

export async function distributePost(
  postId: Types.ObjectId,
  ownerId: Types.ObjectId,
  createdAt: Date,
) {
  const followers = await Follow.find({
    following: ownerId,
  })
    .select("follower")
    .lean();

  const recipients = new Map<string, Types.ObjectId>([
    [String(ownerId), ownerId],
    ...followers.map((follow) => [String(follow.follower), follow.follower] as const),
  ]).values();

  const expiresAt = new Date(createdAt.getTime() + POST_LIFETIME);

  await Feed.bulkWrite(
    [...recipients].map((userId) => ({
      updateOne: {
        filter: {
          user: userId,
          post: postId,
        },
        update: {
          $setOnInsert: {
            user: userId,
            author: ownerId,
            post: postId,
            createdAt,
            expiresAt,
          },
        },
        upsert: true,
      },
    })),
    { ordered: false },
  );
}

export async function addRecentPostsToFeed(
  recipientId: Types.ObjectId,
  authorId: Types.ObjectId,
) {
  const cutoff = new Date(Date.now() - POST_LIFETIME);
  const posts = await Post.find({
    owner: authorId,
    parentPost: null,
    createdAt: { $gt: cutoff },
  })
    .select("_id createdAt")
    .lean();

  if (posts.length === 0) return;

  await Feed.bulkWrite(
    posts.map((post) => ({
      updateOne: {
        filter: { user: recipientId, post: post._id },
        update: {
          $setOnInsert: {
            user: recipientId,
            author: authorId,
            post: post._id,
            createdAt: post.createdAt,
            expiresAt: new Date(post.createdAt.getTime() + POST_LIFETIME),
          },
        },
        upsert: true,
      },
    })),
    { ordered: false },
  );
}

export async function removeAuthorFromFeed(
  recipientId: Types.ObjectId,
  authorId: Types.ObjectId,
) {
  await Feed.deleteMany({ user: recipientId, author: authorId });
}
