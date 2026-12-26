import type { Request, Response } from "express";
import { Types } from "mongoose";
import { Notification } from "../models/notification.models";

export async function getNotifications(req: Request, res: Response) {
  const recipient = new Types.ObjectId(res.locals.userId);
  const limit = Math.min(50, Math.max(1, Number.parseInt(String(req.query.limit), 10) || 30));
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipient })
      .populate("actor", "username profilePicture")
      .populate("post", "content")
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit)
      .lean(),
    Notification.countDocuments({ recipient, readAt: null }),
  ]);
  res.status(200).json({ notifications, unreadCount });
}

export async function markNotificationsRead(_req: Request, res: Response) {
  const result = await Notification.updateMany(
    { recipient: res.locals.userId, readAt: null },
    { $set: { readAt: new Date() } },
  );
  res.status(200).json({ updatedCount: result.modifiedCount });
}
