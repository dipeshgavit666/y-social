import mongoose, { Document, Types, Schema } from "mongoose";

export interface IPost extends Document {
  _id: Types.ObjectId;
  owner: Types.ObjectId;
  content: string;
  imageUrl?: string;
  imagePublicId?: string;
  parentPost?: Types.ObjectId;
  likes: Types.ObjectId[];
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
      trim: true,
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

    parentPost: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      default: null,
    },

    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true },
);

postSchema.index({
  owner: 1,
  parentPost: 1,
  createdAt: -1,
  _id: -1,
});

postSchema.index({
  parentPost: 1,
  createdAt: -1,
  _id: -1,
});

postSchema.index({
  createdAt: 1,
});

postSchema.index({
  likes: 1,
});

export const Post = mongoose.model<IPost>("Post", postSchema);
