import type { Request, Response } from "express";
import { Types } from "mongoose";
import { Message } from "../models/message.models";
import { User } from "../models/user.models";
import { publishToUsers } from "../services/message-sockets.service";

const USER_FIELDS = "username profilePicture";

export async function getConversations(_req: Request, res: Response) {
  const userId = new Types.ObjectId(res.locals.userId);
  const messages = await Message.find({ $or: [{ sender: userId }, { recipient: userId }] })
    .sort({ createdAt: -1, _id: -1 })
    .limit(500)
    .populate("sender", USER_FIELDS)
    .populate("recipient", USER_FIELDS)
    .lean();

  const conversations = new Map<string, { user: unknown; lastMessage: unknown; unreadCount: number; updatedAt: Date }>();
  for (const message of messages) {
    const ownSender = String(message.sender._id) === String(userId);
    const partner = ownSender ? message.recipient : message.sender;
    const partnerId = String(partner._id);
    const current = conversations.get(partnerId);
    if (current) {
      if (!ownSender && !message.readAt) current.unreadCount += 1;
      continue;
    }
    conversations.set(partnerId, {
      user: partner,
      lastMessage: message,
      unreadCount: !ownSender && !message.readAt ? 1 : 0,
      updatedAt: message.createdAt,
    });
  }

  res.status(200).json({ conversations: [...conversations.values()] });
}

export async function getConversation(req: Request, res: Response) {
  const ownId = new Types.ObjectId(res.locals.userId);
  const partner = await User.findOne({ username: String(req.params.username).toLowerCase() }).select(USER_FIELDS).lean();
  if (!partner) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  if (String(partner._id) === String(ownId)) {
    res.status(400).json({ message: "You cannot message yourself" });
    return;
  }

  const filter = { $or: [{ sender: ownId, recipient: partner._id }, { sender: partner._id, recipient: ownId }] };
  const messages = await Message.find(filter).sort({ createdAt: -1, _id: -1 }).limit(100)
    .populate("sender", USER_FIELDS)
    .populate("recipient", USER_FIELDS)
    .lean();
  await Message.updateMany({ sender: partner._id, recipient: ownId, readAt: null }, { $set: { readAt: new Date() } });
  const ordered = messages.reverse();
  res.status(200).json({ user: partner, messages: ordered });
  if (ordered.some((message) => String(message.sender._id) === String(partner._id) && message.readAt === null)) {
    const ownUser = await User.findById(ownId).select("username").lean();
    if (ownUser) publishToUsers([String(partner._id)], { type: "messages:read", username: ownUser.username });
  }
}

export async function sendMessage(req: Request, res: Response) {
  const senderId = new Types.ObjectId(res.locals.userId);
  const username = String(req.params.username).toLowerCase();
  const { content } = req.body ?? {};
  if (typeof content !== "string" || !content.trim()) {
    res.status(400).json({ message: "Message cannot be empty" });
    return;
  }
  if (content.trim().length > 4000) {
    res.status(400).json({ message: "Message cannot exceed 4000 characters" });
    return;
  }
  const [recipient, sender] = await Promise.all([
    User.findOne({ username }).select("_id username profilePicture").lean(),
    User.findById(senderId).select("_id username profilePicture").lean(),
  ]);
  if (!recipient) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  if (!sender || String(recipient._id) === String(senderId)) {
    res.status(400).json({ message: "You cannot message yourself" });
    return;
  }

  const message = await Message.create({ sender: senderId, recipient: recipient._id, content: content.trim() });
  const result = { ...message.toObject(), sender, recipient };
  const event = { type: "message:new", message: result };
  publishToUsers([String(senderId), String(recipient._id)], event);
  res.status(201).json({ message: result });
}

export async function markConversationRead(req: Request, res: Response) {
  const ownId = new Types.ObjectId(res.locals.userId);
  const partner = await User.findOne({ username: String(req.params.username).toLowerCase() }).select("_id username").lean();
  if (!partner) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  const result = await Message.updateMany({ sender: partner._id, recipient: ownId, readAt: null }, { $set: { readAt: new Date() } });
  const ownUser = await User.findById(ownId).select("username").lean();
  if (ownUser) publishToUsers([String(partner._id)], { type: "messages:read", username: ownUser.username });
  res.status(200).json({ updatedCount: result.modifiedCount });
}
