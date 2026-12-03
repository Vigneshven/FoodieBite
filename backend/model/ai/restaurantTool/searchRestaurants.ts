import { prisma } from "@/backend/lib/prisma";

type RestaurantSearchParams = {
  name?: string;
  foodType?: "veg" | "non-veg";
  cuisine?: string;
  city?: string;
  minRating?: number;
};

export async function searchRestaurants({
  name,
  foodType,
  cuisine,
  city,
  minRating,
}: RestaurantSearchParams) {
  const restaurants = await prisma.restaurants.findMany({
    where: {
      status: "active",

      ...(name && {
        name: {
          contains: name,
        },
      }),

      ...(foodType && {
        category:
          foodType === "veg"
            ? { in: ["veg", "both"] }
            : { in: ["non-veg", "both"] },
      }),

      ...(cuisine && {
        cuisines: {
          contains: cuisine,
        },
      }),

      ...(city && {
        city: {
          contains: city,
        },
      }),

      ...(minRating !== undefined && {
        rating: {
          gte: minRating,
        },
      }),
    },

    select: {
      id: true,
      name: true,
      description: true,
      category: true,
      rating: true,
      cuisines: true,
      city: true,
      image: true,
      phone: true,
      streetAddress: true,
      landmark: true,
      state: true,
      postalCode: true,
      openingHours: true,
    },
  });

  if (restaurants.length === 0) {
    return {
      count: 0,
      message: "No restaurants found matching your search criteria.",
    };
  }

  return {
    count: restaurants.length,
    restaurants,
  };
}
