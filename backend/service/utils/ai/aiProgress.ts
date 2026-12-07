import type { Event } from "@google/adk";

type AIProgressCallback = (message: string) => void;

type ProgressArgs = {
  foodType?: string;
  minRating?: number;
  minPrice?: number;
  maxPrice?: number;
  searchTerm?: string;
  name?: string;
  city?: string;
  cuisine?: string;
  restaurantName?: string;
  categoryName?: string;
};

type ToolCallArgs = {
  agent_name?: string;
  foodType?: string;
  minRating?: number;
  minPrice?: number;
  maxPrice?: number;
  searchTerm?: string;
  name?: string;
  city?: string;
  cuisine?: string;
  restaurantName?: string;
  categoryName?: string;
};

function asText(value: string | undefined): string {
  return typeof value === "string" ? value : "";
}

function getAgentName(args: ToolCallArgs | undefined): string {
  const value = args?.agent_name;
  return typeof value === "string" ? value : "";
}

function toProgressArgs(args: ToolCallArgs | undefined): ProgressArgs {
  if (!args) return {};

  return {
    foodType: typeof args.foodType === "string" ? args.foodType : undefined,
    minRating: typeof args.minRating === "number" ? args.minRating : undefined,
    minPrice: typeof args.minPrice === "number" ? args.minPrice : undefined,
    maxPrice: typeof args.maxPrice === "number" ? args.maxPrice : undefined,
    searchTerm:
      typeof args.searchTerm === "string" ? args.searchTerm : undefined,
    name: typeof args.name === "string" ? args.name : undefined,
    city: typeof args.city === "string" ? args.city : undefined,
    cuisine: typeof args.cuisine === "string" ? args.cuisine : undefined,
    restaurantName:
      typeof args.restaurantName === "string" ? args.restaurantName : undefined,
    categoryName:
      typeof args.categoryName === "string" ? args.categoryName : undefined,
  };
}

function hasValue(value: string | number | undefined): boolean {
  if (typeof value === "number") return Number.isFinite(value);
  return typeof value === "string" && value.trim().length > 0;
}

function emitMessages(
  messages: string[],
  onProgress: AIProgressCallback | undefined,
  lastProgress: string,
): string {
  let current = lastProgress;
  for (const message of messages) {
    if (!message || message === current) continue;
    onProgress?.(message);
    current = message;
  }
  return current;
}

function restaurantTransferFallback(): string[] {
  return ["Finding restaurants..."];
}

function menuTransferFallback(): string[] {
  return ["Exploring restaurant menu..."];
}

function recommendationTransferFallback(): string[] {
  return ["Preparing food recommendations..."];
}

function restaurantMessagesForTool(
  toolName: string,
  args: ProgressArgs,
): string[] {
  if (toolName === "check_restaurant_open") {
    return ["Checking restaurant opening hours..."];
  }

  if (toolName !== "search_restaurants") {
    return [];
  }

  const hasName = hasValue(args.name);
  const hasFoodType = hasValue(args.foodType);
  const hasMinRating = hasValue(args.minRating);
  const hasMinPrice = hasValue(args.minPrice);
  const hasMaxPrice = hasValue(args.maxPrice);
  const hasCity = hasValue(args.city);
  const hasCuisine = hasValue(args.cuisine);

  if (
    hasName &&
    !hasFoodType &&
    !hasMinRating &&
    !hasMinPrice &&
    !hasMaxPrice &&
    !hasCity &&
    !hasCuisine
  ) {
    return ["Finding restaurant information..."];
  }

  if (args.foodType === "veg" || args.foodType === "non-veg") {
    return ["Finding restaurants...", "Applying food preferences..."];
  }

  if (hasMinRating) {
    return ["Finding restaurants...", "Filtering by rating..."];
  }
  return [
    "Understanding your request...",
    "Finding restaurants...",
    "Searching matching restaurants...",
  ];
}

function menuMessagesForTool(toolName: string, args: ProgressArgs): string[] {
  if (toolName === "search_menu_categories") {
    return ["Checking menu categories..."];
  }

  if (toolName !== "search_menu_items") {
    return [];
  }

  const hasSearchTerm = hasValue(args.searchTerm);
  const hasCategoryName = hasValue(args.categoryName);
  const hasMinPrice = hasValue(args.minPrice);
  const hasMaxPrice = hasValue(args.maxPrice);
  const hasPrice = hasMinPrice || hasMaxPrice;

  if (
    args.foodType === "veg" &&
    !hasSearchTerm &&
    !hasCategoryName &&
    !hasPrice
  ) {
    return ["Searching vegetarian menu items..."];
  }
  if (args.foodType === "non_veg" && (hasSearchTerm || hasCategoryName)) {
    return ["Searching non-vegetarian menu items..."];
  }
  if (args.foodType === "veg") {
    return ["Searching vegetarian menu items..."];
  }
  if (args.foodType === "non_veg") {
    return ["Searching non-vegetarian menu items..."];
  }

  if (hasPrice && (hasSearchTerm || hasCategoryName)) {
    return ["Searching menu items...", "Filtering by price..."];
  }

  return ["Exploring restaurant menu...", "Searching menu items..."];
}

function recommendationMessagesForTool(
  toolName: string,
  args: ProgressArgs,
): string[] {
  if (toolName !== "search_menu_items") {
    return [];
  }

  const hasSearchTerm = hasValue(args.searchTerm);
  const hasCategoryName = hasValue(args.categoryName);
  const hasMinPrice = hasValue(args.minPrice);
  const hasMaxPrice = hasValue(args.maxPrice);
  const hasPrice = hasMinPrice || hasMaxPrice;
  const hasRestaurantName = hasValue(args.restaurantName);

  if (hasPrice) {
    return ["Understanding your budget...", "Finding matching food..."];
  }

  if (args.foodType === "veg") {
    return ["Preparing food recommendations...", "Searching menu items..."];
  }

  if (args.foodType === "non_veg") {
    return [
      "Preparing food recommendations...",
      "Searching non-vegetarian items...",
    ];
  }

  if (hasRestaurantName && !hasSearchTerm && !hasCategoryName) {
    return ["Exploring restaurant menu...", "Finding food recommendations..."];
  }

  return ["Preparing food recommendations...", "Searching menu items..."];
}

function readFunctionCallArgs(
  argsValue: object | undefined,
): ToolCallArgs | undefined {
  if (!argsValue) return undefined;
  const value = argsValue as ToolCallArgs;
  return value;
}

export function createAIProgressReporter(
  onProgress: AIProgressCallback | undefined,
): (event: Event) => void {
  let lastProgress = "";
  let activeAgent = "";
  let pendingAgent = "";

  return (event: Event): void => {
    if (!onProgress) return;

    const author = asText(event.author);
    if (author && author !== "foodiebite_assistant") {
      activeAgent = author;
    }

    for (const part of event.content?.parts ?? []) {
      const functionCall = part.functionCall;

      if (functionCall?.name === "transfer_to_agent") {
        const agentName = getAgentName(readFunctionCallArgs(functionCall.args));
        if (!agentName) continue;
        activeAgent = agentName;
        pendingAgent = agentName;
        continue;
      }

      if (functionCall?.name) {
        const toolName = functionCall.name;
        const args = toProgressArgs(readFunctionCallArgs(functionCall.args));
        let messages: string[] = [];

        if (
          activeAgent === "restaurant_agent" ||
          pendingAgent === "restaurant_agent"
        ) {
          messages = restaurantMessagesForTool(toolName, args);
          if (messages.length === 0) messages = restaurantTransferFallback();
        } else if (
          activeAgent === "menu_agent" ||
          pendingAgent === "menu_agent"
        ) {
          messages = menuMessagesForTool(toolName, args);
          if (messages.length === 0) messages = menuTransferFallback();
        } else if (
          activeAgent === "food_recommendation_agent" ||
          pendingAgent === "food_recommendation_agent"
        ) {
          messages = recommendationMessagesForTool(toolName, args);
          if (messages.length === 0)
            messages = recommendationTransferFallback();
        } else {
          if (toolName === "check_restaurant_open") {
            messages = ["Checking restaurant opening hours..."];
          } else if (toolName === "search_restaurants") {
            messages = ["Searching matching restaurants..."];
          } else if (toolName === "search_menu_categories") {
            messages = ["Checking menu categories..."];
          } else if (toolName === "search_menu_items") {
            messages = ["Searching menu items..."];
          }
        }

        pendingAgent = "";
        lastProgress = emitMessages(messages, onProgress, lastProgress);
        continue;
      }
      if (part.functionResponse?.name) {
        pendingAgent = "";
        continue;
      }
    }
  };
}
