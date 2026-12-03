import { searchRestaurants } from "@/backend/model/ai/restaurantTool/searchRestaurants";
import { checkRestaurantOpenService } from "@/backend/service/tool/checkRestaurantOpenService";
import { FunctionTool } from "@google/adk";
import z from "zod";

const searchRestaurantsParams = z.object({
  foodType: z
    .enum(["veg", "non-veg"])
    .optional()
    .describe("Filter restaurants by food type: veg or non-veg."),

  name: z.string().optional().describe("Search for a restaurant by its name."),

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

const checkRestaurantOpenParams = z.object({
  name: z
    .string()
    .min(1)
    .describe("The exact or parital name of the restaurant to check"),
});

export const searchRestaurantsTool = new FunctionTool({
  name: "search_restaurants",
  description:
    "Search active restaurants using optional filters such as food type, cuisine, city, and minimum rating. Customers can combine multiple filters or search without filters.",
  parameters: searchRestaurantsParams,
  execute: searchRestaurants,
});

export const checkRestaurantOpenTool = new FunctionTool({
  name: "check_restaurant_open",
  description:
    "Check whether a specific active restaurant is currently open or closed based on its opening hours and the current time in India. Use this tool when customers ask whether a restaurant is open now.",
  parameters: checkRestaurantOpenParams,
  execute: checkRestaurantOpenService,
});
