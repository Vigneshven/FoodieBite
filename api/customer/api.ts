import {
  CustomerCartActionResponse,
  CustomerCartItemResponse,
  CustomerCartsResponse,
  CustomerMenuFilters,
  CustomerRestaurant,
  CustomerRestaurantMenuResponse,
  CustomerRestaurantResponse,
} from "./types/type";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getCustomerRestaurants(): Promise<CustomerRestaurantResponse> {
  const res = await fetch(`${BASE_URL}/api/customer/restaurants`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch the restaurants");
  }

  return res.json();
}

export async function getCustomerRestaurantsById(
  id: number,
): Promise<{ message: string; data: CustomerRestaurant }> {
  const res = await fetch(`${BASE_URL}/api/customer/restaurants/${id}`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch the restaurant");
  }

  return res.json();
}

// restaurant menu items

export async function getCustomerRestaurantMenu(
  restaurantId: number,
): Promise<CustomerRestaurantMenuResponse> {
  const res = await fetch(`${BASE_URL}/api/customer/menu/${restaurantId}`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch the restaurant menu items");
  }

  return res.json();
}

// menu filters

export async function getFilteredCustomerRestaurantMenu(
  restaurantId: number,
  filters: CustomerMenuFilters,
): Promise<CustomerRestaurantMenuResponse> {
  const query = new URLSearchParams();

  if (filters.foodType) {
    query.set("foodType", filters.foodType);
  }

  if (filters.categoryId !== undefined) {
    query.set("categoryId", String(filters.categoryId));
  }

  if (filters.search?.trim()) {
    query.set("search", filters.search.trim());
  }

  if (filters.sort) {
    query.set("sort", filters.sort);
  }

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/customer/menu/${restaurantId}?${query.toString()}`,
    {
      credentials: "include",
      cache: "no-store",
    },
  );

  if (!res.ok) {
    throw new Error("Failed to filter restaurant menu");
  }

  return res.json();
}

// cart items

export async function getCustomerCarts(): Promise<CustomerCartsResponse> {
  const res = await fetch(`${BASE_URL}/api/customer/cart`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch customer carts");
  }

  return res.json();
}

export async function updateCartItem(
  cartItemId: number,
  quantity: number,
): Promise<CustomerCartItemResponse> {
  const res = await fetch(`${BASE_URL}/api/customer/cart/${cartItemId}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ quantity }),
  });

  if (!res.ok) {
    throw new Error("Failed to update cart item");
  }

  return res.json();
}

export async function deleteCartItem(
  cartItemId: number,
): Promise<CustomerCartActionResponse> {
  const res = await fetch(`${BASE_URL}/api/customer/cart/${cartItemId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to remove cart item");
  }

  return res.json();
}
