import { Router } from "express";

import { login, logout, register } from "../controllers/auth.controllers";
import { authRateLimit } from "../middleware/rate-limit.middleware";

const router = Router();

router.post("/login", authRateLimit, login);
router.post("/register", authRateLimit, register);
router.post("/logout", authRateLimit, logout);

export default router;
