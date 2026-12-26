import { Router } from "express";

import {
  getMe,
  getUserByUsername,
  updateMyProfile,
  updateMyProfilePicture,
  getUserFollowers,
  getUserFollowing,
  getUserPosts,
  getUserReplies,
  deleteMyAccount,
  followUser,
  unfollowUser,
} from "../controllers/user.controllers";

import { requireAuth, optionalAuth } from "../middlewares/auth.middleware";
import { getNotifications, markNotificationsRead } from "../controllers/notification.controllers";
import { searchUsers } from "../controllers/user.controllers";
import { parseImageUpload } from "../middlewares/image-upload.middleware";
import { uploadRateLimit, writeRateLimit } from "../middleware/rate-limit.middleware";
import { cacheGet } from "../middleware/response-cache.middleware";

const router = Router();

router.get("/me", requireAuth, getMe);
router.patch("/me", requireAuth, writeRateLimit, updateMyProfile);
router.patch("/me/profile-picture", requireAuth, writeRateLimit, uploadRateLimit, parseImageUpload, updateMyProfilePicture);
router.delete("/me", requireAuth, writeRateLimit, deleteMyAccount);
router.get("/notifications", requireAuth, getNotifications);
router.patch("/notifications/read", requireAuth, writeRateLimit, markNotificationsRead);
router.get("/search", optionalAuth, cacheGet(15), searchUsers);
router.post("/:username/follow", requireAuth, writeRateLimit, followUser);
router.delete("/:username/follow", requireAuth, writeRateLimit, unfollowUser);

router.get("/:username", optionalAuth, cacheGet(30), getUserByUsername);
router.get("/:username/followers", cacheGet(15), getUserFollowers);
router.get("/:username/following", cacheGet(15), getUserFollowing);
router.get("/:username/posts", cacheGet(10), getUserPosts);
router.get("/:username/replies", cacheGet(10), getUserReplies);

export default router;
