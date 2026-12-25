import type { Request, Response, NextFunction, CookieOptions } from "express";

import { findOrCreateUser, AuthError } from "../services/auth.service";

const IS_PROD = process.env.NODE_ENV === "production";

export const AUTH_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: IS_PROD ? "none" : "lax",
  path: "/",
};

const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000;

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { username, password } = req.body ?? {};

    const { user, accessToken, isNewUser } = await findOrCreateUser(
      username,
      password,
    );

    res.cookie("access_token", accessToken, {
      ...AUTH_COOKIE_OPTIONS,
      maxAge: COOKIE_MAX_AGE,
    });

    res.status(isNewUser ? 201 : 200).json({
      user,
      isNewUser,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      res.status(error.status).json({
        message: error.message,
      });
      return;
    }

    next(error);
  }
}

export function logout(req: Request, res: Response) {
  res.clearCookie("access_token", AUTH_COOKIE_OPTIONS);

  res.status(204).end();
}
