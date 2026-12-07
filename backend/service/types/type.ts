export type OpeningHour = {
  day: string;
  isClosed: boolean;
  openTime: string;
  closeTime: string;
  is24Hours: boolean;
};

// sendmessage ai progress

export type AIProgressCallback = (message: string) => void;

// restaurant cards and menu cards for displaying restaurant with images

export type RestaurantCard = {
  id: number;
  name: string;
  description: string | null;
  category: string;
  rating: number;
  cuisines: string | null;
  city: string;
  image: string | null;
};

export type MenuItemCards = {
  id: number;
  name: string;
  description: string | null;
  price: string;
  image: string | null;
  foodType: string;
  category: {
    id: number;
    name: string;
  } | null;
};

export type AICards = {
  restaurants: RestaurantCard[];
  menuItems: MenuItemCards[];
};
