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

// menu items

export type MenuItem = {
  id: number;
  name: string;
  description: string | null;
  price: string;
  image: string | null;
  category: string | null;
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
  category?: string;
  foodType: "veg" | "non_veg";
  isAvailable?: boolean;
};

export type UpdateMenuItemData = {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  foodType?: "veg" | "non_veg";
  image?: string;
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
