import type { Request, Response, NextFunction, CookieOptions } from "express";

import { authenticateUser, registerUser, AuthError } from "../services/auth.service";

const IS_PROD = process.env.NODE_ENV === "production";

export const AUTH_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: IS_PROD ? "none" : "lax",
  path: "/",
};

const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000;

async function respondWithSession(
  operation: () => ReturnType<typeof authenticateUser> | ReturnType<typeof registerUser>,
  res: Response,
  next: NextFunction,
) {
  try {
    const { user, accessToken, isNewUser } = await operation();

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

export async function login(req: Request, res: Response, next: NextFunction) {
  const { email, username, password } = req.body ?? {};
  await respondWithSession(
    () => authenticateUser(email ?? username, password),
    res,
    next,
  );
}

export async function register(req: Request, res: Response, next: NextFunction) {
  const { email, username, password } = req.body ?? {};
  await respondWithSession(
    () => registerUser(email, username, password),
    res,
    next,
  );
}

export function logout(req: Request, res: Response) {
  res.clearCookie("access_token", AUTH_COOKIE_OPTIONS);

  res.status(204).end();
}
