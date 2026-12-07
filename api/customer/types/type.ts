export type OpeningHours = {
  day: string;
  isClosed: boolean;
  openTime: string;
  closeTime: string;
  is24Hours: boolean;
};

export type CustomerRestaurant = {
  id: number;
  name: string;
  image: string | null;
  logo: string | null;
  description: string | null;
  category: string;
  cuisines: string;
  rating: number;
  city: string;
  state: string;
  streetAddress: string;
  openingHours: OpeningHours[];
};

export type CustomerRestaurantResponse = {
  message: string;
  data: CustomerRestaurant[];
};

// restaurant menu items types

export type CustomerMenuItem = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  foodType: string;
  isAvailable: boolean;
};

export type CustomerMenuCategory = {
  id: number;
  name: string;
  menuItems: CustomerMenuItem[];
};

export type CustomerRestaurantMenu = {
  id: number;
  name: string;
  logo: string | null;
  menuCategories: CustomerMenuCategory[];
  menuItems: CustomerMenuItem[];
};

export type CustomerRestaurantMenuResponse = {
  message: string;
  data: CustomerRestaurantMenu;
};

// menu filters

export type CustomerMenuFilters = {
  foodType?: "veg" | "non-veg";
  categoryId?: number;
  search?: string;
  sort?: "price_asc" | "price_desc";
};

// cart items

export type CustomerCartRestaurant = {
  id: number;
  name: string;
  image: string;
  logo: string | null;
  streetAddress: string | null;
  landmark: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
  phone: string | null;
};

export type CustomerCartItem = {
  id: number;
  cartId: number;
  menuItemId: number;
  quantity: number;
  menuItem: {
    id: number;
    name: string;
    description: string | null;
    price: string | number;
    image: string | null;
    foodType: string;
    isAvailable: boolean;
  };
};

export type CustomerCart = {
  id: number;
  customerId: number;
  restaurantId: number;
  restaurant: CustomerCartRestaurant;
  items: CustomerCartItem[];
  createdAt: string;
  updatedAt: string;
};

export type CustomerCartsResponse = {
  message: string;
  data: CustomerCart[];
};

export type CustomerCartItemResponse = {
  message: string;
  data: CustomerCartItem;
};

export type CustomerCartActionResponse = {
  message: string;
};
