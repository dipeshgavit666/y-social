import type { Request, Response, NextFunction } from "express";

import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import { getJwtSecret } from "../services/auth.service";

export function verifyAccessToken(token: string): string {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"],
    issuer: "y-social",
    audience: "y-social-client",
  });

  if (
    typeof payload === "string" ||
    typeof payload.userId !== "string" ||
    !Types.ObjectId.isValid(payload.userId)
  ) {
    throw new Error("Invalid token payload");
  }

  return payload.userId;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.access_token;

  if (!token) {
    res.status(401).json({
      message: "Not logged in",
    });
    return;
  }

  try {
    res.locals.userId = verifyAccessToken(token);
  } catch {
    res.status(401).json({
      message: "Invalid or expired token",
    });
    return;
  }

  next();
}

export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.access_token;

  if (token) {
    try {
      res.locals.userId = verifyAccessToken(token);
    } catch {
      // Continue as an unauthenticated visitor.
    }
  }

  next();
}
