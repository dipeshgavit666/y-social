import type { Request, Response } from "express";
import { Feed } from "../models/feed.models";

export async function getPersonalizedFeed(req: Request, res: Response) {
  const userId = res.locals.userId;

  const page = Math.min(
    10000,
    Math.max(1, parseInt(String(req.query.page), 10) || 1),
  );

  const limit = Math.min(
    50,
    Math.max(1, parseInt(String(req.query.limit), 10) || 20),
  );

  const entries = await Feed.find({
    user: userId,
    expiresAt: { $gt: new Date() },
  })
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate({
      path: "post",
      select: "owner content imageUrl likes createdAt",
      populate: {
        path: "owner",
        select: "username profilePicture",
      },
    })
    .lean();

  const posts = entries.map((entry) => entry.post).filter(Boolean);

  res.status(200).json({
    posts,
    pagination: {
      page,
      limit,
    },
  });
}
