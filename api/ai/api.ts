import { AIRequestError } from "@/utils/AIRequestError";
import {
  AIErrorResponse,
  CreateConversationResponse,
  GetConversationsResponse,
  SendMessageResponse,
} from "./types/type";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function createConversation(): Promise<string> {
  const res = await fetch(`${BASE_URL}/api/ai/conversations`, {
    method: "POST",
    credentials: "include",
  });

  const result: CreateConversationResponse = await res.json();

  if (!res.ok) {
    throw new Error("Failed to create conversation");
  }

  return result.data;
}

export async function getConversations() {
  const res = await fetch(`${BASE_URL}/api/ai/conversations`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result: GetConversationsResponse = await res.json();

  if (!res.ok) {
    throw new Error("Failed to fetch conversations");
  }

  return result.data;
}

export async function sendAIMessage(sessionId: string, message: string) {
  const res = await fetch(
    `${BASE_URL}/api/ai/conversations/${sessionId}/messages`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    },
  );

  const result = (await res.json()) as SendMessageResponse & AIErrorResponse;

  if (!res.ok) {
    throw new AIRequestError(
      result.message || "Unable to process your message.Please try again",
      res.status,
      result.code,
    );
  }

  return result.data;
}

export async function getConversationMessages(sessionId: string) {
  const res = await fetch(
    `${BASE_URL}/api/ai/conversations/${sessionId}/messages`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    },
  );

  const result = await res.json();

  if (!res.ok) {
    throw new Error("Failed to fetch the conversation message");
  }

  return result.data;
}

export async function deleteConversation(sessionId: string) {
  const res = await fetch(`${BASE_URL}/api/ai/conversations/${sessionId}`, {
    method: "DELETE",
    credentials: "include",
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error("Failed to delete conversation");
  }

  return result;
}
