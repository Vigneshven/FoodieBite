export type RestaurantSearchParams = {
  name?: string;
  foodType?: "veg" | "non-veg";
  cuisine?: string;
  city?: string;
  minRating?: number;
};