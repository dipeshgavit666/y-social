import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware";
import { updateMyProfile } from "../controllers/user.controllers";

const router = Router();

router.patch("/me", requireAuth, updateMyProfile);

export default router;
