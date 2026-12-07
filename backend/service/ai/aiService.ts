import { rootAgent } from "@/backend/agent/agent";
import { isFinalResponse, Runner } from "@google/adk";
import {
  initializeSessionService,
  sessionService,
} from "@/backend/agent/sessionService";
import { randomUUID } from "node:crypto";
import {
  createConversationModel,
  deleteConversationModel,
  getConversationsModel,
  updateConversationTitleModel,
} from "@/backend/model/ai/conversationModel";
import { generateConversationTitle } from "@/backend/utils/ai/generateConversationTitle";
import {
  AICards,
  AIProgressCallback,
  MenuItemCards,
  RestaurantCard,
} from "../types/type";
import { createAIProgressReporter } from "../utils/ai/aiProgress";

const APP_NAME = "foodiebite";

const runner = new Runner({
  appName: APP_NAME,
  agent: rootAgent,
  sessionService,
});

let initializationPromise: Promise<void> | null = null;

async function ensureInitialized() {
  if (!initializationPromise) {
    initializationPromise = initializeSessionService();
  }
  await initializationPromise;
}

export async function createConversation(userId: string) {
  await ensureInitialized();

  const sessionId = randomUUID();

  console.log("New conversation created:", sessionId);

  await sessionService.createSession({
    appName: APP_NAME,
    userId,
    sessionId,
  });

  await createConversationModel(sessionId, Number(userId));

  return sessionId;
}

export async function sendMessage(
  userId: string,
  sessionId: string,
  message: { text: string },
  onProgress?: AIProgressCallback,
) {
  await ensureInitialized();

  const session = await sessionService.getSession({
    appName: APP_NAME,
    userId,
    sessionId,
  });

  if (!session) {
    throw new Error("Conversation not found");
  }
  let response = "";
  const reportProgress = createAIProgressReporter(onProgress);
  const cards: AICards = {
    restaurants: [],
    menuItems: [],
  };

  for await (const event of runner.runAsync({
    userId,
    sessionId,
    newMessage: { parts: [{ text: message.text }] },
  })) {
    console.dir(
      {
        author: event.author,
        parts: event.content?.parts,
      },
      { depth: null },
    );
    if (event.errorCode) {
      throw new Error(`AI_PROVIDER_ERROR_${event.errorCode}`);
    }

    reportProgress(event);

    for (const part of event.content?.parts ?? []) {
      const functionResponse = part.functionResponse;

      if (!functionResponse) continue;

      if (functionResponse.name === "search_restaurants") {
        const result = functionResponse.response as {
          restaurants?: RestaurantCard[];
        };
        cards.restaurants = result.restaurants ?? [];
      }

      if (functionResponse.name === "search_menu_items") {
        const result = functionResponse.response as {
          menuItems?: MenuItemCards[];
        };
        cards.menuItems = result.menuItems ?? [];
      }
    }

    if (isFinalResponse(event)) {
      response = (event.content?.parts ?? [])
        .map((part) => part.text ?? "")
        .filter((text) => text.trim().length > 0)
        .join("\n");
    }
  }
  if (!response.trim()) {
    throw new Error("AI_EMPTY_RESPONSE");
  }

  const title = generateConversationTitle(message.text);

  await updateConversationTitleModel(sessionId, title);

  return { sessionId, response, cards };
}

export async function getConversations(userId: string) {
  await ensureInitialized();

  const conversations = await getConversationsModel(Number(userId));

  return conversations;
}

export async function getConversationMessage(
  userId: string,
  sessionId: string,
) {
  await ensureInitialized();

  const session = await sessionService.getSession({
    appName: APP_NAME,
    userId,
    sessionId,
  });

  if (!session) {
    throw new Error("Conversation not found");
  }

  const messages: {
    role: "user" | "assistant";
    content: string;
    cards?: AICards;
  }[] = [];

  let cards: AICards = {
    restaurants: [],
    menuItems: [],
  };

  for (const event of session.events) {
    const parts = event.content?.parts ?? [];

    for (const part of parts) {
      const functionResponse = part.functionResponse;
      if (!functionResponse) continue;

      if (functionResponse.name === "search_restaurants") {
        const result = functionResponse.response as {
          restaurants?: RestaurantCard[];
        };
        cards.restaurants = result.restaurants ?? [];
      }

      if (functionResponse.name === "search_menu_items") {
        const result = functionResponse.response as {
          menuItems?: MenuItemCards[];
        };
        cards.menuItems = result.menuItems ?? [];
      }
    }

    const role = event.content?.role;

    if (role !== "user" && role !== "model") continue;

    const content = parts
      .map((part) => part.text ?? "")
      .filter((text) => text.trim().length > 0)
      .join("\n");

    if (!content.trim()) continue;

    if (role === "user") {
      messages.push({
        role: "user",
        content,
      });
    } else {
      const hasCards =
        cards.restaurants.length > 0 || cards.menuItems.length > 0;
      messages.push({
        role: "assistant",
        content,
        ...(hasCards ? { cards: { ...cards } } : {}),
      });

      cards = {
        restaurants: [],
        menuItems: [],
      };
    }
  }

  return messages;
}

export async function deleteConversation(userId: string, sessionId: string) {
  await ensureInitialized();

  const session = await sessionService.getSession({
    appName: APP_NAME,
    userId,
    sessionId,
  });

  if (!session) {
    throw new Error("Conversation not found");
  }

  await sessionService.deleteSession({
    appName: APP_NAME,
    userId,
    sessionId,
  });

  await deleteConversationModel(sessionId, Number(userId));

  return {
    message: "Conversation deleted successfully",
  };
}
