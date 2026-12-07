
import { prisma } from "@/backend/lib/prisma";
import { MenuFilters } from "./types/types";

export async function getCustomerRestaurantMenu(
  restaurantId: number,
  filters: MenuFilters,
) {
  const searchValue = filters.search?.trim();

  const itemWhere = {
    isAvailable: true,
    ...(filters.foodType && {
      foodType:
        filters.foodType === "non-veg"
          ? ("non_veg" as const)
          : ("veg" as const),
    }),
    ...(searchValue && {
      OR: [
        { name: { contains: searchValue } },
        { description: { contains: searchValue } },
      ],
    }),
  };

  const orderBy = filters.sort
    ? {
        price:
          filters.sort === "price_asc" ? ("asc" as const) : ("desc" as const),
      }
    : {
        createdAt: "desc" as const,
      };

  return prisma.restaurants.findFirst({
    where: {
      id: restaurantId,
      status: "active",
    },
    select: {
      id: true,
      name: true,
      logo: true,
      menuCategories: {
        where: {
          ...(filters.categoryId !== undefined && {
            id: filters.categoryId,
          }),
          menuItems: {
            some: itemWhere,
          },
        },
        orderBy: {
          createdAt: "asc",
        },
        select: {
          id: true,
          name: true,
          menuItems: {
            where: itemWhere,
            orderBy,
            select: {
              id: true,
              name: true,
              description: true,
              price: true,
              image: true,
              foodType: true,
              isAvailable: true,
            },
          },
        },
      },
      menuItems: {
        where: {
          ...itemWhere,
          categoryId: null,
          ...(filters.categoryId !== undefined && {
            id: -1,
          }),
        },
        orderBy,
        select: {
          id: true,
          name: true,
          description: true,
          price: true,
          image: true,
          foodType: true,
          isAvailable: true,
        },
      },
    },
  });
}
