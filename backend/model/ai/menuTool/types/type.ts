export type SearchMenuCategoriesParams = {
  restaurantName: string;
};

export type SearchMenuItemsParams = {
  restaurantName: string;
  foodType?: "veg" | "non_veg";
  categoryName?: string;
  searchTerm?: string;
  minPrice?: number;
  maxPrice?: number;
};
