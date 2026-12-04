import type { Request, Response } from "express";
import {
  createConversation,
  deleteConversation,
  getConversationMessage,
  getConversations,
  sendMessage,
} from "@/backend/service/ai/aiService";
import {
  errorResponse,
  successResponse,
} from "@/backend/utils/api/apiResponse";
import { isRateLimitError } from "../utils/rateLimitError";

export async function createConversationContoller(req: Request, res: Response) {
  try {
    const userId = String(req.id);

    const sessionId = await createConversation(userId);

    return successResponse(res, {
      message: "Created conversation",
      statusCode: 201,
      data: sessionId,
    });
  } catch (error) {
    console.log(error);
    return errorResponse(res, {
      statusCode: 500,
      message: "Unable to create conversation",
    });
  }
}

export async function sendMessageController(req: Request, res: Response) {
  try {
    const userId = String(req.id);
    const { message } = req.body;

    const sessionId = req.params.sessionId;

    console.log("Session ID:", sessionId);
    console.log("Session ID type:", typeof sessionId);
    console.log("Request params:", req.params);

    if (typeof sessionId !== "string") {
      return errorResponse(res, {
        message: "Invalid session id",
        statusCode: 400,
      });
    }

    if (!message || typeof message !== "string") {
      return errorResponse(res, {
        statusCode: 400,
        message: "message is required",
      });
    }

    const result = await sendMessage(userId, sessionId, {
      text: message.trim(),
    });

    return successResponse(res, {
      data: result,
      statusCode: 200,
    });
  } catch (error) {
    console.log(error);
    if (error instanceof Error && isRateLimitError(error)) {
      return errorResponse(res, {
        statusCode: 429,
        message:
          "Sorry! Our AI assistant is temporarily unavailable due to high demand. Please try again in a moment.",
      });
    }

    if (error instanceof Error && error.message === "AI_EMPTY_RESPONSE") {
      return errorResponse(res, {
        statusCode: 502,
        message:
          "Sorry! Our AI assistant couldnot generate response. Please try again in a moment.",
      });
    }

    return errorResponse(res, {
      message: "Unable to process your message.Please try again later",
    });
  }
}

export async function getConversationController(req: Request, res: Response) {
  try {
    const userId = String(req.id);

    const conversations = await getConversations(userId);

    return successResponse(res, {
      message: "Fetched conversations successfully",
      statusCode: 200,
      data: conversations,
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      statusCode: 500,
      message: "Unable to fetch conversations",
    });
  }
}

export async function getConversationMessageController(
  req: Request,
  res: Response,
) {
  try {
    const userId = String(req.id);
    const sessionId = req.params.sessionId;

    if (typeof sessionId !== "string") {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid sessionId",
      });
    }

    const messages = await getConversationMessage(userId, sessionId);

    return successResponse(res, {
      statusCode: 200,
      message: "Conversation messages fetch successfully",
      data: messages,
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      statusCode: 500,
      message: "Unable to fetch conversation messages",
    });
  }
}

export async function deleteConversationController(
  req: Request,
  res: Response,
) {
  try {
    const userId = String(req.id);
    const sessionId = req.params.sessionId;

    if (typeof sessionId !== "string") {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid sessionId",
      });
    }

    await deleteConversation(userId, sessionId);

    return successResponse(res, {
      statusCode: 200,
      message: "Conversation deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return errorResponse(res, {
      statusCode: 500,
      message: "Unable to delete conversation",
    });
  }
}
