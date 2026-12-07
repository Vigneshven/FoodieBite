export type RestaurantForm = {
  name: string;
  description: string;
  restaurantType: string;
  category: string;
  cuisines: string;
  phone: string;
  email: string;
  streetAddress: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  logo: string;
  image: string;
  openingHours: {
    day: string;
    isClosed: boolean;
    is24Hours: boolean;
    openTime: string;
    closeTime: string;
  }[];
};

export type AcceptRestaurantInvitationResponse = {
  message: string;
  data: {
    id: number;
    username: string;
    email: string;
    role: "restaurant_owner";
    onboardingStatus: string;
  };
};

// menu category

export type MenuCategory = {
  id: number;
  name: string;
  restaurantId: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    menuItems: number;
  };
};

export type CreateMenuCategory = {
  name: string;
};

export type UpdateMenuCategory = {
  name: string;
};

export type MenuCategoriesResponse = {
  message: string;
  data: MenuCategory[];
};

export type MenuCategoryResponse = {
  message: string;
  data: MenuCategory;
};

// menu items

export type MenuItem = {
  id: number;
  name: string;
  description: string | null;
  price: string;
  image: string | null;
  categoryId: number | null;
  category: MenuCategory | null;
  foodType: "veg" | "non_veg";
  isAvailable: boolean;
  restaurantId: number;
  createdAt: string;
  updatedAt: string;
};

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

export type MenuItemsResponse = {
  message: string;
  data: MenuItem[];
};

export type MenuItemResponse = {
  message: string;
  data: MenuItem;
};
