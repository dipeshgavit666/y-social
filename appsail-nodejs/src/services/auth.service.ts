import { User } from "../models/user.models";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export class AuthError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = "AuthError";
  }
}

const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 12;

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return secret;
}

function validatePassword(password: unknown): asserts password is string {
  if (typeof password !== "string" || password.length < 8) {
    throw new AuthError("Password must be at least 8 characters", 400);
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new AuthError("Password cannot exceed 72 bytes", 400);
  }
}

function issueToken(user: { _id: unknown; username: string; bio: string; profilePicture: string; email?: string }) {
  const accessToken = jwt.sign({ userId: String(user._id) }, getJwtSecret(), {
    algorithm: "HS256",
    expiresIn: "1d",
    issuer: "y-social",
    audience: "y-social-client",
  });
  return {
    user: {
      id: String(user._id),
      username: user.username,
      email: user.email,
      bio: user.bio,
      profilePicture: user.profilePicture,
    },
    accessToken,
  };
}

export async function registerUser(email: unknown, username: unknown, password: unknown) {
  if (typeof email !== "string" || typeof username !== "string") {
    throw new AuthError("Email and username are required", 400);
  }
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();
  if (normalizedEmail.length > 254 || !EMAIL_REGEX.test(normalizedEmail)) {
    throw new AuthError("Enter a valid email address", 400);
  }
  if (!USERNAME_REGEX.test(normalizedUsername)) {
    throw new AuthError("Username must be 3-24 characters: a-z, 0-9 or _", 400);
  }
  validatePassword(password);

  const [emailTaken, usernameTaken] = await Promise.all([
    User.exists({ email: normalizedEmail }),
    User.exists({ username: normalizedUsername }),
  ]);
  if (emailTaken) throw new AuthError("An account with this email already exists. Sign in instead.", 409);
  if (usernameTaken) throw new AuthError("That username is already in use. Choose another one.", 409);

  try {
    const user = await User.create({
      email: normalizedEmail,
      username: normalizedUsername,
      password: await bcrypt.hash(password, SALT_ROUNDS),
    });
    return { ...issueToken(user), isNewUser: true };
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      const duplicate = error as { keyPattern?: Record<string, unknown>; keyValue?: Record<string, unknown>; message?: string };
      const [emailExists, usernameExists] = await Promise.all([
        User.exists({ email: normalizedEmail }),
        User.exists({ username: normalizedUsername }),
      ]);
      if (emailExists || duplicate.keyPattern?.email || duplicate.keyValue?.email || duplicate.message?.includes("email_1")) {
        throw new AuthError("An account with this email already exists. Sign in instead.", 409);
      }
      if (usernameExists || duplicate.keyPattern?.username || duplicate.keyValue?.username || duplicate.message?.includes("username_1")) {
        throw new AuthError("That username is already in use. Choose another one.", 409);
      }
      throw new AuthError("Could not create the account because of a database index conflict. Please retry.", 409);
    }
    throw error;
  }
}

export async function authenticateUser(emailOrUsername: unknown, password: unknown) {
  if (typeof emailOrUsername !== "string" || !emailOrUsername.trim()) {
    throw new AuthError("Email and password are required", 400);
  }
  validatePassword(password);
  const identifier = emailOrUsername.trim().toLowerCase();
  const user = await User.findOne({
    $or: [{ email: identifier }, { username: identifier }],
  }).select("+password");

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AuthError("Invalid email/username or password", 401);
  }

  return { ...issueToken(user), isNewUser: false };
}
