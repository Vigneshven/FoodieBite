import { CreateMenuCategoryData, UpdateMenuCategoryData } from "@/backend/model/restaurantOwner/types/types";
import {
  AcceptRestaurantInvitationResponse,
  CreateMenuItemData,
  MenuCategoriesResponse,
  MenuCategory,
  MenuCategoryResponse,
  MenuItem,
  MenuItemResponse,
  MenuItemsResponse,
  RestaurantForm,
  UpdateMenuItemData,
} from "./type/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getMyRestaurant() {
  const res = await fetch(`${BASE_URL}/api/restaurant-owner/restaurant`, {
    method: "GET",
    credentials: "include",
  });
  const result = await res.json();

  if (!res.ok) {
    throw new Error("Failed to Fetch Restaurant");
  }

  return result.data;
}

export async function updateMyRestaurant(data: FormData) {
  const res = await fetch(`${BASE_URL}/api/restaurant-owner/restaurant`, {
    method: "PATCH",
    credentials: "include",
    body: data,
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error("Failed to update restaurant details");
  }

  return result;
}

export async function acceptRestaurantInvitation(
  token: string,
): Promise<AcceptRestaurantInvitationResponse> {
  const res = await fetch(`${BASE_URL}/api/auth/accept-restaurant-invitation`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ token }),
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error("Failed to accept restaurant invitation");
  }

  return result;
}

export async function createMyRestaurant(data: FormData) {
  const res = await fetch(`${BASE_URL}/api/restaurant-owner/restaurant`, {
    method: "POST",
    credentials: "include",
    body: data,
  });
  const result = await res.json();

  if (!res.ok) {
    throw new Error("Failed to submit restaurant profile");
  }

  return result;
}

// menu category

export async function getMyMenuCategories(): Promise<MenuCategory[]> {
  const res = await fetch(`${BASE_URL}/api/restaurant-owner/menu/categories`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result: MenuCategoriesResponse = await res.json();

  if (!res.ok) {
    throw new Error("Failed to fetch menu categories");
  }

  return result.data;
}

export async function getMyMenuCategoryById(id: number): Promise<MenuCategory> {
  const res = await fetch(
    `${BASE_URL}/api/restaurant-owner/menu/categories/${id}`,
    {
      method: "GET",
      credentials: "include",
    },
  );

  const result: MenuCategoryResponse = await res.json();

  if (!res.ok) {
    throw new Error("Failed to fetch menu category");
  }

  return result.data;
}

export async function createMyMenuCategory(
  data: CreateMenuCategoryData,
): Promise<MenuCategory> {
  const res = await fetch(`${BASE_URL}/api/restaurant-owner/menu/categories`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: MenuCategoryResponse = await res.json();

  if (!res.ok) {
    throw new Error("Failed to create menu category");
  }

  return result.data;
}

export async function updateMyMenuCategory(
  id: number,
  data: UpdateMenuCategoryData,
): Promise<MenuCategory> {
  const res = await fetch(
    `${BASE_URL}/api/restaurant-owner/menu/categories/${id}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  const result: MenuCategoryResponse = await res.json();

  if (!res.ok) {
    throw new Error("Failed to update menu category");
  }

  return result.data;
}

export async function deleteMyMenuCategory(id: number): Promise<void> {
  const res = await fetch(
    `${BASE_URL}/api/restaurant-owner/menu/categories/${id}`,
    {
      method: "DELETE",
      credentials: "include",
    },
  );

  await res.json();

  if (!res.ok) {
    throw new Error("Failed to delete menu category");
  }
}

// menu items

export async function getMyMenuItems(): Promise<MenuItem[]> {
  const res = await fetch(`${BASE_URL}/api/restaurant-owner/menu`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result: MenuItemsResponse = await res.json();

  if (!res.ok) {
    throw new Error("Failed to fetch menu items");
  }

  return result.data;
}

export async function getMyMenuItem(id: number): Promise<MenuItem> {
  const res = await fetch(`${BASE_URL}/api/restaurant-owner/menu/${id}`, {
    method: "GET",
    credentials: "include",
  });

  const result: MenuItemResponse = await res.json();

  if (!res.ok) {
    throw new Error("Failed to fetch menu item");
  }

  return result.data;
}

export async function createMyMenuItem(
  data: CreateMenuItemData,
): Promise<MenuItem> {
  const res = await fetch(`${BASE_URL}/api/restaurant-owner/menu`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: MenuItemResponse = await res.json();

  if (!res.ok) {
    throw new Error("Failed to create menu item");
  }

  return result.data;
}

export async function updateMyMenuItem(
  id: number,
  data: UpdateMenuItemData,
): Promise<MenuItem> {
  const res = await fetch(`${BASE_URL}/api/restaurant-owner/menu/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: MenuItemResponse = await res.json();

  if (!res.ok) {
    throw new Error("Failed to update menu item");
  }

  return result.data;
}

export async function deleteMyMenuItem(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/restaurant-owner/menu/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  await res.json();

  if (!res.ok) {
    throw new Error("Failed to delete menu item");
  }
}
