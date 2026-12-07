import { prisma } from "@/backend/lib/prisma";
import { SearchMenuCategoriesParams } from "./types/type";

export async function searchMenuCategories({
  restaurantName,
}: SearchMenuCategoriesParams) {
  const restaurants = await prisma.restaurants.findMany({
    where: {
      status: "active",
      name: {
        contains: restaurantName,
      },
    },
    select: {
      id: true,
      name: true,
      city: true,
    },
  });
  if (restaurants.length === 0) {
    return {
      count: 0,
      message: `No active restaurant found matching "${restaurantName}".`,
    };
  }

  if (restaurants.length > 1) {
    return {
      count: restaurants.length,
      message: "Multiple restaurants found. Ask the customer to clarify.",
      restaurants,
    };
  }
  const restaurant = restaurants[0];

  const categories = await prisma.menu_categories.findMany({
    where: {
      restaurantId: restaurant.id,
    },
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });
  if (categories.length === 0) {
    return {
      restaurant: restaurant.name,
      count: 0,
      message: "This restaurant has no menu categories available yet.",
    };
  }
  return {
    restaurant: restaurant.name,
    count: categories.length,
    categories,
  };
}
