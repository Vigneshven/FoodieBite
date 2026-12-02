import { searchRestaurants } from "@/backend/model/ai/restaurantTool/searchRestaurants";
import { FunctionTool } from "@google/adk";
import z from "zod";

const searchRestaurantsParams = z.object({
  foodType: z
    .enum(["veg", "non-veg"])
    .optional()
    .describe("Filter restaurants by food type: veg or non-veg."),

  cuisine: z
    .string()
    .optional()
    .describe(
      "Filter restaurants by cuisine, such as Chinese, Indian, or Italian.",
    ),

  city: z
    .string()
    .optional()
    .describe("Filter restaurants by city, such as Vellore or Chennai."),

  minRating: z
    .number()
    .min(0)
    .max(5)
    .optional()
    .describe("Find restaurants with this minimum rating or higher."),
});

export const searchRestaurantsTool = new FunctionTool({
  name: "search_restaurants",
  description:
    "Search active restaurants using optional filters such as food type, cuisine, city, and minimum rating. Customers can combine multiple filters or search without filters.",
  parameters: searchRestaurantsParams,
  execute: searchRestaurants,
});
