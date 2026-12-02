import { prisma } from "@/backend/lib/prisma";

export async function searchRestaurantsByFoodType({
  foodType,
}: {
  foodType: "veg" | "non-veg";
}) {
  const restaurants = await prisma.restaurants.findMany({
    where: {
      category: foodType,
      status: "active",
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
      message: `No ${foodType} restaurants found.`,
    };
  }

  return {
    count: restaurants.length,
    restaurants,
  };
}
