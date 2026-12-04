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
import { sendSSE } from "../utils/sse";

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
  const userId = String(req.id);
  const { message } = req.body;

  const sessionId = req.params.sessionId;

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

  let clientDisconnected = false;

  res.on("close", () => {
    clientDisconnected = true;
  });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  sendSSE(res, "progress", {
    message: "Understanding your request...",
  });
  try {
    const result = await sendMessage(
      userId,
      sessionId,
      {
        text: message.trim(),
      },
      (progress) => {
        if (!clientDisconnected) {
          sendSSE(res, "progress", { message: progress });
        }
      },
    );

    if (!clientDisconnected) {
      sendSSE(res, "complete", result);
      res.end();
    }

    // return successResponse(res, {
    //   data: result,
    //   statusCode: 200,
    // });
  } catch (error) {
    console.log(error);
    let errorMessage =
      "Unable to process your message. Please try again later.";
    let errorCode = 500;

    if (error instanceof Error && isRateLimitError(error)) {
      errorMessage =
        "Sorry! Our AI assistant is temporarily unavailable due to high demand. Please try again in a moment.";
      errorCode = 429;
    } else if (
      error instanceof Error &&
      error.message === "AI_EMPTY_RESPONSE"
    ) {
      errorMessage =
        "Sorry! Our AI assistant could not generate a response. Please try again.";
      errorCode = 502;
    } else if (
      error instanceof Error &&
      error.message.includes("AI_PROVIDER_ERROR_503")
    ) {
      errorMessage =
        "Our AI assistant is temporarily experiencing high demand. Please try again.";
      errorCode = 503;
    }

    if (!clientDisconnected) {
      sendSSE(res, "error", {
        message: errorMessage,
        code: errorCode,
      });

      res.end();
    }

    // return errorResponse(res, {
    //   message: "Unable to process your message.Please try again later",
    // });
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
