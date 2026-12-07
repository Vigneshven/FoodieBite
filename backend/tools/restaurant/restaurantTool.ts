import { searchRestaurants } from "@/backend/model/ai/restaurantTool/searchRestaurants";
import { checkRestaurantOpenService } from "@/backend/service/tool/checkRestaurantOpenService";
import { FunctionTool } from "@google/adk";
import {
  checkRestaurantOpenParams,
  searchMenuCategoriesParams,
  searchMenuItemsParams,
  searchRestaurantsParams,
} from "../zodValidationParams/Params";
import { searchMenuCategories } from "@/backend/model/ai/menuTool/searchMenuCategories";
import { searchMenuItems } from "@/backend/model/ai/menuTool/searchMenuItem";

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

export const searchMenuCategoriesTool = new FunctionTool({
  name: "search_menu_categories",
  description:
    "Find an active restaurant by name and retrieve its menu categories.",
  parameters: searchMenuCategoriesParams,
  execute: searchMenuCategories,
});

export const searchMenuItemsTool = new FunctionTool({
  name: "search_menu_items",
  description:
    "Find an active restaurant by name and search its available menu items. Supports optional food type, category name, search term, minimum price, and maximum price filters.",
  parameters: searchMenuItemsParams,
  execute: searchMenuItems,
});
