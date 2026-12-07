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

export async function sendAIMessage(
  sessionId: string,
  message: string,
  onProgress?: (message: string) => void,
) {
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

  if (!res.ok) {
    const result = (await res.json()) as AIErrorResponse;
    throw new AIRequestError(
      result.message || "Unable to process your message.Please try again",
      res.status,
      result.code,
    );
  }

  if (!res.body) {
    throw new Error("Unable to read AI response stream.");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let response: SendMessageResponse["data"] | null = null;

  while (true) {
    const { done, value } = await reader.read();

    buffer += decoder.decode(value, { stream: !done });

    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const eventText of events) {
      if (!eventText.trim()) continue;

      const eventName = eventText
        .split("\n")
        .find((line) => line.startsWith("event:"))
        ?.slice(6)
        .trim();

      const dataLine = eventText
        .split("\n")
        .find((line) => line.startsWith("data:"));

      if (!eventName || !dataLine) continue;

      const data = JSON.parse(dataLine.slice(5).trim());

      if (eventName === "progress") {
        onProgress?.(data.message);
      } else if (eventName === "complete") {
        response = data as SendMessageResponse["data"];
      } else if (eventName === "error") {
        throw new AIRequestError(data.message, res.status, data.code);
      }
    }

    if (done) break;
  }

  if (!response) {
    throw new Error("AI response stream ended unexpectedly.");
  }

  return response;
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
