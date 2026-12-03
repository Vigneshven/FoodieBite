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
      category: data.category,
      foodType: data.foodType,
      isAvailable: data.isAvailable ?? true,
      restaurantId,
    },
  });
}

export async function getMenuItems(restaurantId: number) {
  return prisma.menu_items.findMany({
    where: {
      restaurantId,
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
  });
}

export async function updateMenuItem(
  restaurantId: number,
  menuItemId: number,
  data: UpdateMenuItemData,
) {
  return prisma.menu_items.updateMany({
    where: {
      id: menuItemId,
      restaurantId,
    },
    data,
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
