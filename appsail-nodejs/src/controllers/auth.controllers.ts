import type { Request, Response, NextFunction } from "express";
import { findOrCreateUser, AuthError } from "../services/auth.service";

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { username, password } = req.body ?? {};
    const { user, accessToken } = await findOrCreateUser(username, password);

    res.cookie("access_token", accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 1000 * 60 * 60 * 24,
    });

    res.status(200).json({ user });
  } catch (err) {
    if (err instanceof AuthError) {
      res.status(err.status).json({ message: err.message });
      return;
    }
    next(err);
  }
}
