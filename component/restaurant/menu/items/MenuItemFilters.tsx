"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@base-ui/react";
import { Plus, Search, X } from "lucide-react";

type MenuItemFiltersProps = {
  search: string;
  onSearchChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  availability: string;
  onAvailabilityChange: (value: string) => void;
  categories: string[];
  onAddMenuItem: () => void;
};

export default function MenuItemFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  availability,
  onAvailabilityChange,
  categories,
  onAddMenuItem,
}: MenuItemFiltersProps) {
  const hasFilters =
    search !== "" || category !== "All" || availability !== "All";

  const clearFilters = () => {
    onSearchChange("");
    onCategoryChange("All");
    onAvailabilityChange("All");
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search menu items..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-lg bg-white p-2 pl-9"
          />
        </div>
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="h-10 w-full shrink-0 rounded-md border border-input bg-background px-3 text-sm outline-none sm:w-auto"
        >
          <option value="All">All Categories</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          value={availability}
          onChange={(e) => onAvailabilityChange(e.target.value)}
          className="h-10 w-full shrink-0 rounded-md border border-input bg-background px-3 text-sm outline-none sm:w-auto"
        >
          <option value="All">All Availability</option>
          <option value="Available">Available</option>
          <option value="Unavailable">Unavailable</option>
        </select>
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            onClick={clearFilters}
            className="gap-2"
          >
            <X className="size-4" />
            Clear
          </Button>
        )}
      </div>
      <Button type="button" onClick={onAddMenuItem} className="shrink-0">
        <Plus className="mr-2 size-4" />
        Add Menu Item
      </Button>
    </div>
  );
}
