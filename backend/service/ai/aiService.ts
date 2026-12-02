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
) {
  await ensureInitialized();

  const session = await sessionService.getSession({
    appName: APP_NAME,
    userId,
    sessionId,
  });

  if (!session) {
    throw new Error(
      `Session not found for userId: ${userId}, sessionId: ${sessionId}`,
    );
  }
  const responseParts: string[] = [];

  for await (const event of runner.runAsync({
    userId,
    sessionId,
    newMessage: { parts: [{ text: message.text }] },
  })) {
    if (isFinalResponse(event)) {
      for (const part of event.content?.parts ?? []) {
        if (part.text) {
          responseParts.push(part.text);
        }
      }
    }
  }

  const title = generateConversationTitle(message.text);

  console.log("Title update requested:");
  console.log("Session ID:", sessionId);
  console.log("Generated title:", title);

  await updateConversationTitleModel(sessionId, title);

  return { sessionId, response: responseParts.join(" ") };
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

  const messages = session.events
    .filter((event) => {
      return event.content?.role === "user" || event.content?.role === "model";
    })
    .map((event) => ({
      role: event.content?.role === "user" ? "user" : "assistant",
      content:
        event.content?.parts
          ?.map((part) => part.text)
          .filter((text) => text)
          .join("") ?? "",
    }))
    .filter((message) => message.content !== "");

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
