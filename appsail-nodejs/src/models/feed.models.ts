import mongoose, { Schema, Types } from "mongoose";

export interface IFeed {
  user: Types.ObjectId;
  author: Types.ObjectId;
  post: Types.ObjectId;
  createdAt: Date;
  expiresAt: Date;
}

const feedSchema = new Schema<IFeed>({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  author: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  post: {
    type: Schema.Types.ObjectId,
    ref: "Post",
    required: true,
  },

  createdAt: {
    type: Date,
    required: true,
  },

  expiresAt: {
    type: Date,
    required: true,
  },
});

feedSchema.index({ user: 1, post: 1 }, { unique: true });

feedSchema.index({
  user: 1,
  createdAt: -1,
  _id: -1,
});

feedSchema.index({ user: 1, author: 1, createdAt: -1 });
feedSchema.index({ post: 1 });
feedSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Feed = mongoose.model<IFeed>("Feed", feedSchema);
