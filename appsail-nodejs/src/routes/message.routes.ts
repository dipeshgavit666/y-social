import { Router } from "express";
import { getConversation, getConversations, markConversationRead, sendMessage } from "../controllers/message.controllers";
import { requireAuth } from "../middlewares/auth.middleware";

const router = Router();
router.use(requireAuth);
router.get("/", getConversations);
router.get("/:username", getConversation);
router.post("/:username", sendMessage);
router.post("/:username/read", markConversationRead);

export default router;
