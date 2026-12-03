
import { prisma } from "@/backend/lib/prisma";
import { getRestaurantForMenu } from "./menuModel";
import { CreateMenuCategoryData, UpdateMenuCategoryData } from "./types/types";

export async function createMenuCategory(
  restaurantId: number,
  data: CreateMenuCategoryData
) {
  return await prisma.menu_categories.create({
    data: {
      name: data.name,
      restaurantId,
    },
  });
}


export async function getMenuCategories(restaurantId: number) {
  return await prisma.menu_categories.findMany({
    where: {
      restaurantId,
    },
    include: {
      _count: {
        select: {
          menuItems: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getMenuCategoryById(
  restaurantId: number,
  categoryId: number
) {
  return await prisma.menu_categories.findFirst({
    where: {
      id: categoryId,
      restaurantId,
    },
    include: {
      _count: {
        select: {
          menuItems: true,
        },
      },
    },
  });
}

export async function updateMenuCategory(
  restaurantId: number,
  categoryId: number,
  data: UpdateMenuCategoryData
) {
  return await prisma.menu_categories.updateMany({
    where: {
      id: categoryId,
      restaurantId,
    },
    data,
  });
}

export async function deleteMenuCategory(
  restaurantId: number,
  categoryId: number
) {
  return await prisma.menu_categories.deleteMany({
    where: {
      id: categoryId,
      restaurantId,
    },
  });
}

export async function getRestaurantForMenuCategory(ownerId: number) {
  return await getRestaurantForMenu(ownerId);
}
