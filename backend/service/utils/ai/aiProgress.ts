import type { Event } from "@google/adk";

type AIProgressCallback = (message: string) => void;

const toolMessages: Record<string, string> = {
  search_restaurants: "Searching matching restaurants...",
  search_menu_items: "Searching available menu items...",
  search_menu_categories: "Checking menu categories...",
  check_restaurant_open: "Checking restaurant opening hours...",
};

const agentMessages: Record<string, string> = {
  restaurant_agent: "Finding restaurants...",
  menu_agent: "Exploring restaurant menus...",
  food_recommendation_agent: "Preparing food recommendations...",
};

export function reportAIProgress(
  event: Event,
  onProgress: AIProgressCallback | undefined,
  lastProgress: string,
): string {
  if (!onProgress) return lastProgress;

  let progress = "";

  for (const part of event.content?.parts ?? []) {
    if (part.functionCall?.name === "transfer_to_agent") {
      const agentName = part.functionCall.args?.agent_name;

      if (typeof agentName === "string") {
        progress = agentMessages[agentName] ?? "";
      }
    } else if (part.functionCall?.name) {
      progress = toolMessages[part.functionCall.name] ?? "";
    }

    if (part.functionResponse?.name === "search_restaurants") {
      progress = "Preparing restaurant details...";
    } else if (part.functionResponse?.name) {
      progress = "Reviewing the available results...";
    }
  }

  if (!progress && event.author) {
    progress = agentMessages[event.author] ?? "";
  }

  if (progress && progress !== lastProgress) {
    onProgress(progress);
    return progress;
  }

  return lastProgress;
}
