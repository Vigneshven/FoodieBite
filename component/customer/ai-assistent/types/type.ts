import { AICards } from "@/api/ai/types/type";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  cards?: AICards;
};
