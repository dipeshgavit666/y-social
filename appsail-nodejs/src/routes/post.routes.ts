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
import { uploadRateLimit, writeRateLimit } from "../middleware/rate-limit.middleware";
import { cacheGet } from "../middleware/response-cache.middleware";

const router = Router();

// Feed routes
router.get("/feed", optionalAuth, cacheGet(5), getFeed);
router.get("/feed/following", requireAuth, cacheGet(5), getPersonalizedFeed);

router.post("/", requireAuth, writeRateLimit, uploadRateLimit, parseImageUpload, createPost);
router.get("/:postId", optionalAuth, cacheGet(15), getPostById);
router.patch("/:postId", requireAuth, writeRateLimit, updatePost);
router.delete("/:postId", requireAuth, writeRateLimit, deletePost);
router.post("/:postId/replies", requireAuth, writeRateLimit, createReply);
router.get("/:postId/replies", optionalAuth, cacheGet(10), getPostReplies);
router.post("/:postId/like", requireAuth, writeRateLimit, toggleLike);

export default router;
