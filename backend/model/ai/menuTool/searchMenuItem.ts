import { prisma } from "@/backend/lib/prisma";
import { SearchMenuItemsParams } from "./types/type";

export async function searchMenuItems({
  restaurantName,
  categoryName,
  foodType,
  searchTerm,
  minPrice,
  maxPrice,
}: SearchMenuItemsParams) {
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

  const menuItems = await prisma.menu_items.findMany({
    where: {
      restaurantId: restaurant.id,
      isAvailable: true,

      ...(foodType && {
        foodType,
      }),
      ...(categoryName && {
        category: {
          is: {
            restaurantId: restaurant.id,
            name: {
              contains: categoryName,
            },
          },
        },
      }),

      ...(searchTerm && {
        OR: [
          {
            name: {
              contains: searchTerm,
            },
          },
          {
            description: {
              contains: searchTerm,
            },
          },
        ],
      }),

      ...(minPrice !== undefined && {
        price: {
          gte: minPrice,
        },
      }),

      ...(maxPrice !== undefined && {
        price: {
          lte: maxPrice,
        },
      }),
    },
    select: {
      id: true,
      name: true,
      description: true,
      price: true,
      image: true,
      foodType: true,
      category: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  if (menuItems.length === 0) {
    return {
      restaurant: restaurant.name,
      count: 0,
      message: "No available menu items match your search",
    };
  }
  return {
    restaurant: restaurant.name,
    count: menuItems.length,
    menuItems: menuItems.map((item) => ({
      ...item,
      price: item.price.toString(),
    })),
  };
}
