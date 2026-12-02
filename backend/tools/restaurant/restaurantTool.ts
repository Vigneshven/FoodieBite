import { searchRestaurantsByFoodType } from "@/backend/model/ai/restaurantTool/searchRestaurantsByFoodType";
import { FunctionTool } from "@google/adk";
import z from "zod";

const searchRestaurantsParams = z.object({
  foodType: z
    .enum(["veg", "non-veg"])
    .describe("The type of food to search for (veg or non-veg)."),
});

export const searchRestaurantsTool = new FunctionTool({
  name: "search_restaurants_by_food_type",
  description:
    " Search for restaurants based on the specified food type (veg or non-veg).",
  parameters: searchRestaurantsParams,
  execute: searchRestaurantsByFoodType,
});
