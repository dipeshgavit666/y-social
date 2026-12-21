import type { Request, Response } from "express";
import { User } from "../models/user.models";

const EDITABLE_FIELDS = ["name", "bio", "avatarUrl"] as const;

export async function getMe(req: Request, res: Response) {
  const user = await User.findById(res.locals.userId).select("-password");
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json({ user });
}

export async function getUserByUsername(req: Request, res: Response) {
  const user = await User.findOne({
    username: String(req.params.username).toLowerCase(),
  }).select("username name bio avatarUrl");

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json({ user });
}

export async function updateMyProfile(req: Request, res: Response) {
  const updates: Record<string, string> = {};

  for (const field of EDITABLE_FIELDS) {
    const value = req.body?.[field];
    if (typeof value === "string") updates[field] = value.trim();
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ message: "Nothing to update" });
    return;
  }

  const user = await User.findByIdAndUpdate(
    res.locals.userId,
    { $set: updates },
    { returnDocument: "after", runValidators: true },
  ).select("-password");

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json({ user });
}

export async function deleteMyAccount(req: Request, res: Response) {
  await User.findByIdAndDelete(res.locals.userId);
  res.clearCookie("access_token", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
  });
  res.status(204).end();
}
