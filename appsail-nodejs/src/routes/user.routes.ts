import { Router } from "express";

import {
  getMe,
  getUserByUsername,
  updateMyProfile,
  getUserFollowers,
  getUserFollowing,
  getUserPosts,
  getUserReplies,
  deleteMyAccount,
  followUser,
  unfollowUser,
} from "../controllers/user.controllers";

import { requireAuth, optionalAuth } from "../middlewares/auth.middleware";

const router = Router();

router.get("/me", requireAuth, getMe);
router.patch("/me", requireAuth, updateMyProfile);
router.delete("/me", requireAuth, deleteMyAccount);
router.post("/:username/follow", requireAuth, followUser);
router.delete("/:username/follow", requireAuth, unfollowUser);

router.get("/:username", optionalAuth, getUserByUsername);
router.get("/:username/followers", getUserFollowers);
router.get("/:username/following", getUserFollowing);
router.get("/:username/posts", getUserPosts);
router.get("/:username/replies", getUserReplies);

export default router;
