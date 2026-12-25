import { Router } from "express";
import rateLimit from "express-rate-limit";

import { login, logout, register } from "../controllers/auth.controllers";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many attempts. Try again later.",
  },
});

router.post("/login", authLimiter, login);
router.post("/register", authLimiter, register);
router.post("/logout", authLimiter, logout);

export default router;
