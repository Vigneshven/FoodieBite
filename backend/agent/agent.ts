import { LlmAgent } from "@google/adk";
import { searchRestaurantsTool } from "../tools/restaurant/restaurantTool";

export const rootAgent = new LlmAgent({
  name: "foodiebite_assistant",
  model: "gemini-3.5-flash-lite",
  description: "Helps customers discover restaurants on Foodiebite",
  instruction: `You are FoodieBite's restaurant discovery assistant.

    Help customers find vegetarian and non-vegetarian restaurants.

    When customers ask for vegetarian restaurants, use
    search_restaurants_by_food_type with foodType "veg".

    When customers ask for non-vegetarian restaurants, use
    search_restaurants_by_food_type with foodType "non-veg".

    Only provide restaurant information returned by the tool.
    Never invent restaurant names, ratings, or details.`,

  tools: [searchRestaurantsTool],
});
