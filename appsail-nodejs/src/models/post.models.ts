import mongoose, { Document, Types, Schema } from "mongoose";

export interface IPost extends Document {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  content: string;
  imageUrl?: string;
  imagePublicId?: string;
  likes: Types.ObjectId;
  replies: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<IPost>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      default: "",
      maxlength: [3000, "Post content cannot exceed 3000 characters"],
    },
    imageUrl: {
      type: String,
      default: "",
    },
    imagePublicId: {
      type: String,
      default: "",
    },
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    replies: [
      {
        type: Schema.Types.ObjectId,
        ref: "Post",
      },
    ],
  },
  { timestamps: true },
);

export const Post = mongoose.model<IPost>("Post", postSchema);
