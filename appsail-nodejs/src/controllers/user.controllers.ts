import type { Request, Response } from "express";
import { User } from "../models/user.models";

export async function updateMyProfile(req: Request, res: Response) {
  const { name, bio, avatarUrl } = req.body ?? {};

  const user = await User.findByIdAndUpdate(
    res.locals.userId,
    { $set: { name, bio, avatarUrl } },
    { returnDocument: "after", runValidators: true },
  ).select("-password");

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json({ user });
}
