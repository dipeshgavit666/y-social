import { Router } from "express";

import {
  createPost,
  getPostById,
  getFeed,
  updatePost,
  deletePost,
  createReply,
  getPostReplies,
  toggleLike,
} from "../controllers/post.controllers";
import { getPersonalizedFeed } from "../controllers/feed.controllers";

import { requireAuth, optionalAuth } from "../middlewares/auth.middleware";
import { parseImageUpload } from "../middlewares/image-upload.middleware";

const router = Router();

// Feed routes
router.get("/feed", optionalAuth, getFeed);
router.get("/feed/following", requireAuth, getPersonalizedFeed);

router.post("/", requireAuth, parseImageUpload, createPost);
router.get("/:postId", optionalAuth, getPostById);
router.patch("/:postId", requireAuth, updatePost);
router.delete("/:postId", requireAuth, deletePost);
router.post("/:postId/replies", requireAuth, createReply);
router.get("/:postId/replies", optionalAuth, getPostReplies);
router.post("/:postId/like", requireAuth, toggleLike);

export default router;
