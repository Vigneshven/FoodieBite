import { prisma } from "@/backend/lib/prisma";

export async function getCustomerRestaurants() {
  return prisma.restaurants.findMany({
    where: {
      status: "active",
    },
    select: {
      id: true,
      name: true,
      image: true,
      logo: true,
      description: true,
      category: true,
      cuisines: true,
      rating: true,
      city: true,
      state: true,
      streetAddress: true,
      openingHours: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getCustomerRestaurantById(id: number) {
  return prisma.restaurants.findFirst({
    where: {
      id,
      status: "active",
    },
    select: {
      id: true,
      name: true,
      image: true,
      logo: true,
      description: true,
      category: true,
      cuisines: true,
      rating: true,
      city: true,
      state: true,
      streetAddress: true,
      openingHours: true,
    },
  });
}
