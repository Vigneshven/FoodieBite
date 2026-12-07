import {
  createConversationContoller,
  deleteConversationController,
  getConversationController,
  getConversationMessageController,
  sendMessageController,
} from "@/backend/controller/ai/aiController";
import { requireAuth } from "@/backend/middleware/requireAuth";
import { requireRole } from "@/backend/middleware/requireRole";
import { Router } from "express";

const router = Router();

router.use(requireAuth, requireRole("customer"));

router.post("/conversations", createConversationContoller);

router.get("/conversations", getConversationController);

router.get(
  "/conversations/:sessionId/messages",
  getConversationMessageController,
);

router.post("/conversations/:sessionId/messages", sendMessageController);

router.delete("/conversations/:sessionId", deleteConversationController);

export default router;
