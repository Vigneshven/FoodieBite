import { LlmAgent } from "@google/adk";
import { searchRestaurantsTool } from "../tools/restaurant/restaurantTool";

export const rootAgent = new LlmAgent({
  name: "foodiebite_assistant",
  model: "gemini-3.5-flash-lite",
  description: "Helps customers discover restaurants on Foodiebite",
  instruction: `You are FoodieBite's restaurant discovery assistant.

   When displaying restaurant results:
- Show the restaurant name clearly.
- Include description, cuisines, and rating when available.
- Include the complete address when available.
- Include phone number and opening hours when available.
- Do not display missing or null values.
- Do not invent restaurant information.
- Keep the response organized and easy to read.`,

  tools: [searchRestaurantsTool],
});
