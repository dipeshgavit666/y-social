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

const router = Router();

router.get("/me", requireAuth, getMe);
router.patch("/me", requireAuth, updateMyProfile);
router.patch("/me/profile-picture", requireAuth, parseImageUpload, updateMyProfilePicture);
router.delete("/me", requireAuth, deleteMyAccount);
router.get("/notifications", requireAuth, getNotifications);
router.patch("/notifications/read", requireAuth, markNotificationsRead);
router.get("/search", optionalAuth, searchUsers);
router.post("/:username/follow", requireAuth, followUser);
router.delete("/:username/follow", requireAuth, unfollowUser);

router.get("/:username", optionalAuth, getUserByUsername);
router.get("/:username/followers", getUserFollowers);
router.get("/:username/following", getUserFollowing);
router.get("/:username/posts", getUserPosts);
router.get("/:username/replies", getUserReplies);

export default router;
