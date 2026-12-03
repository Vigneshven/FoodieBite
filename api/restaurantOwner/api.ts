import {
  AcceptRestaurantInvitationResponse,
  CreateMenuItemData,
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
