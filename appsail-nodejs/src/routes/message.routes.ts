import { Router } from "express";
import { getConversation, getConversations, markConversationRead, sendMessage } from "../controllers/message.controllers";
import { requireAuth } from "../middlewares/auth.middleware";
import { writeRateLimit } from "../middleware/rate-limit.middleware";

const router = Router();
router.use(requireAuth);
router.get("/", getConversations);
router.get("/:username", getConversation);
router.post("/:username", writeRateLimit, sendMessage);
router.post("/:username/read", writeRateLimit, markConversationRead);

export default router;
