import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware";
import {
  getMe,
  getUserByUsername,
  updateMyProfile,
  deleteMyAccount,
} from "../controllers/user.controllers";

const router = Router();

router.get("/me", requireAuth, getMe);
router.patch("/me", requireAuth, updateMyProfile);
router.delete("/me", requireAuth, deleteMyAccount);
router.get("/:username", getUserByUsername);

export default router;
