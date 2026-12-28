import { Customer, Restaurant } from "./admin/type/admin/types-api";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export type RegisterCustomer = {
  username: string;
  email: string;
  password: string;
  role: "customer" | "restaurant_owner" | "delivery_partner";
};

export type LoginCustomer = {
  email: string;
  password: string;
};

export type LoginResponse = {
  message: string;
  role: "customer" | "restaurant_owner" | "delivery_partner" | "admin";
  status?: "active" | "inactive";
  onboardingStatus?: string;
  mustChangePassword?: boolean;
};

export type CurrentUser = {
  id: number;
  username: string;
  role: "customer" | "restaurant_owner" | "delivery_partner" | "admin";
  status: "active" | "inactive";
};

export async function registerCustomer(
  data: RegisterCustomer,
): Promise<string> {
  const res = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error(result.message || "Fail to Register Customer");
  }

  return result;
}

export async function login(data: LoginCustomer): Promise<LoginResponse> {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error(result.message || "Failed to Login");
  }

  return result;
}

// forgot password

export async function forgotPassword(data: {
  email: string;
}): Promise<{ message: string }> {
  const res = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error(result.message || "Failed to request password reset");
  }

  return result;
}

// reset password

export async function resetPassword(data: {
  token: string;
  password: string;
}): Promise<{ message: string }> {
  const res = await fetch(`${BASE_URL}/api/auth/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    throw new Error(result.message || "Failed to reset password");
  }

  return result;
}

export async function getCurrentUser(
  cookieHeader: string,
): Promise<CurrentUser | null> {
  const res = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: {
      Cookie: cookieHeader,
    },
    credentials: "include",
    cache: "no-store",
  });

  if (res.status === 401 || res.status === 403 || res.status === 404)
    return null;
  if (!res.ok) throw new Error("Failed to get current user");

  return res.json();
}

export async function logout(): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  if (!res.ok) throw new Error("Failed to log out");
}

export async function getRestaurants(): Promise<Restaurant[]> {
  const res = await fetch(`${BASE_URL}/api/restaurants`, {
    next: { revalidate: 60 },
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to Fetch Restaurants");
  }

  return res.json();
}

export async function getRestaurantById(
  id: string,
): Promise<Restaurant | null> {
  const res = await fetch(`${BASE_URL}/api/restaurants/${id}`, {
    next: { revalidate: 60 },
    credentials: "include",
  });

  if (res.status === 404) return null;

  if (!res.ok) throw new Error("Failed to show restaurant");

  return res.json();
}

export async function addRestaurantInDb(data: {
  name: string;
  image: string;
  category: string;
}) {
  const res = await fetch(`${BASE_URL}/api/restaurants`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error("Failed to add restaurant");
  }

  return res.json();
}

export async function deleteRestaurantInDb(name: string) {
  const res = await fetch(`${BASE_URL}/api/restaurants/${name}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!res.ok) throw new Error("Failed to delete restaurant");

  return res.json();
}

export async function getCustomers(cookieHeader: string): Promise<Customer[]> {
  const res = await fetch(`${BASE_URL}/api/customers`, {
    headers: {
      Cookie: cookieHeader,
    },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch customers (${res.status})`);
  }

  return res.json();
}

export async function getCustomerEmail(email: string) {
  const res = await fetch(`${BASE_URL}/api/customers/${email}`, {
    next: { revalidate: 60 },
    credentials: "include",
  });

  if (res.status === 404) return null;

  if (!res.ok) throw new Error("Failed to get customer");

  return res.json();
}

export async function deleteCustomerInDb(email: string) {
  const res = await fetch(`${BASE_URL}/api/customers/${email}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Failed to delete customer");
  }

  return res.json();
}

export async function statusUpdate(
  email: string,
  status: "active" | "inactive",
) {
  const res = await fetch(`${BASE_URL}/api/customers/${email}/${status}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });
  if (!res.ok) {
    console.log(res.text);
    throw new Error("Failed to update status");
  }

  return res.json();
}
