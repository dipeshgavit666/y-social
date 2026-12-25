import { User } from "../models/user.models";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export class AuthError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;
const SALT_ROUNDS = 12;

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }

  return secret;
}

export async function findOrCreateUser(username: unknown, password: unknown) {
  if (typeof username !== "string" || typeof password !== "string") {
    throw new AuthError("Username and password are required", 400);
  }

  const normalized = username.trim().toLowerCase();

  if (!USERNAME_REGEX.test(normalized)) {
    throw new AuthError("Username must be 3-24 characters: a-z, 0-9 or _", 400);
  }

  if (password.length < 8) {
    throw new AuthError("Password must be at least 8 characters", 400);
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new AuthError("Password cannot exceed 72 bytes", 400);
  }

  const secret = getJwtSecret();

  let user = await User.findOne({
    username: normalized,
  }).select("+password");

  let isNewUser = false;

  if (user) {
    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      throw new AuthError("Invalid username or password", 401);
    }
  } else {
    try {
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

      user = await User.create({
        username: normalized,
        password: hashedPassword,
      });

      isNewUser = true;
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        throw new AuthError("Username already taken, try again", 409);
      }

      throw error;
    }
  }

  const accessToken = jwt.sign({ userId: String(user._id) }, secret, {
    algorithm: "HS256",
    expiresIn: "1d",
    issuer: "y-social",
    audience: "y-social-client",
  });

  return {
    user: {
      id: String(user._id),
      username: user.username,
      bio: user.bio,
      profilePicture: user.profilePicture,
    },
    accessToken,
    isNewUser,
  };
}
