import { prisma } from "@/backend/lib/prisma";
import { CreateMenuItemData, UpdateMenuItemData } from "./types/types";

export async function getRestaurantForMenu(ownerId: number) {
  return prisma.restaurants.findUnique({
    where: {
      ownerId,
    },
  });
}

export async function createMenuItem(
  restaurantId: number,
  data: CreateMenuItemData,
) {
  return prisma.menu_items.create({
    data: {
      name: data.name,
      description: data.description,
      price: data.price,
      image: data.image,
      categoryId: data.categoryId,
      foodType: data.foodType,
      isAvailable: data.isAvailable ?? true,
      restaurantId,
    },
    include: {
      category: true,
    },
  });
}

export async function getMenuItems(restaurantId: number) {
  return prisma.menu_items.findMany({
    where: {
      restaurantId,
    },
    include: {
      category: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getMenuItemById(
  restaurantId: number,
  menuItemId: number,
) {
  return prisma.menu_items.findFirst({
    where: {
      id: menuItemId,
      restaurantId,
    },
    include: {
      category: true,
    },
  });
}

export async function updateMenuItem(
  restaurantId: number,
  menuItemId: number,
  data: UpdateMenuItemData,
) {
  const updateResult = await prisma.menu_items.updateMany({
    where: {
      id: menuItemId,
      restaurantId,
    },
    data,
  });

  if (updateResult.count === 0) {
    return null;
  }

  return prisma.menu_items.findFirst({
    where: {
      id: menuItemId,
      restaurantId,
    },
    include: {
      category: true,
    },
  });
}

export async function deleteMenuItem(restaurantId: number, menuItemId: number) {
  return prisma.menu_items.deleteMany({
    where: {
      id: menuItemId,
      restaurantId,
    },
  });
}
