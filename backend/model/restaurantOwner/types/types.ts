import { Prisma } from "@/backend/prisma/generated/prisma/client";

export type CreateRestaurantData = {
  name: string;
  description: string;
  restaurantType: string;
  cuisines: string;
  category: string;
  phone: string;
  email: string;
  streetAddress: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  logo: string;
  image: string;
  openingHours: Prisma.InputJsonValue;
};

export type UpdateRestaurantData = {
  name?: string;
  description?: string;
  restaurantType?: string;
  cuisines?: string;
  phone?: string;
  streetAddress?: string;
  landmark?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  logo?: string;
  image?: string;
  openingHours?: Prisma.InputJsonValue;
};

// menuitems

export type CreateMenuItemData = {
  name: string;
  description?: string;
  price: number;
  image?: string;
  categoryId?: number | null;
  foodType: "veg" | "non_veg";
  isAvailable?: boolean;
};

export type UpdateMenuItemData = {
  name?: string;
  description?: string;
  price?: number;
  image?: string;
  categoryId?: number | null;
  foodType?: "veg" | "non_veg";
  isAvailable?: boolean;
};

// menu Category

export type CreateMenuCategoryData = {
  name: string;
};

export type UpdateMenuCategoryData = {
  name?: string;
};
