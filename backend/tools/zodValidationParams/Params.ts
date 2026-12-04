import z from "zod";

export const searchRestaurantsParams = z.object({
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

export const checkRestaurantOpenParams = z.object({
  name: z
    .string()
    .min(1)
    .describe("The exact or parital name of the restaurant to check"),
});

export const searchMenuCategoriesParams = z.object({
  restaurantName: z
    .string()
    .min(1)
    .describe(
      "The name of the restaurant whose menu categories the customer wants to see.",
    ),
});

export const searchMenuItemsParams = z.object({
  restaurantName: z
    .string()
    .min(1)
    .describe("The name of the restaurant to search for menu items."),

  foodType: z
    .enum(["veg", "non_veg"])
    .optional()
    .describe("Filter menu items by food type: veg or non-veg."),

  categoryName: z
    .string()
    .optional()
    .describe("Filter menu items by category name, such as Biryani or Pizza."),

  searchTerm: z
    .string()
    .optional()
    .describe("Search menu item names or descriptions."),

  minPrice: z.number().min(0).optional().describe("Minimum menu item price."),

  maxPrice: z.number().min(0).optional().describe("Maximum menu item price."),
});
