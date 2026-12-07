export type MenuFilters = {
  foodType?: "veg" | "non-veg";
  categoryId?: number;
  search?: string;
  sort?: "price_asc" | "price_desc";
};
