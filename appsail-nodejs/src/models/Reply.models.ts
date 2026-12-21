import mongoose, { Schema, Document, Types } from "mongoose";

export interface IReply extends Document {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  post: Types.ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const replySchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
    },
    content: {
      type: String,
      default: "",
      maxlength: [3000, "Post content cannot exceed 3000 characters"],
    },
  },
  { timestamps: true },
);

export const Repy = mongoose.model<IReply>("Reply", replySchema);
