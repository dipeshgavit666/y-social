import mongoose, { Document, Types, Schema } from "mongoose";

export interface IUser extends Document {
  _id: Types.ObjectId;
  username: string;
  email?: string;
  password: string;
  bio: string;
  profilePicture: string;
  profilePicturePublicId: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_]+$/,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    bio: {
      type: String,
      default: "",
      maxlength: 160,
      trim: true,
    },
    profilePicture: {
      type: String,
      default: "",
    },
    profilePicturePublicId: {
      type: String,
    },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUser>("User", userSchema);
