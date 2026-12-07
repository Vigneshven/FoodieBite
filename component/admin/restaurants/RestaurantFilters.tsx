"use client";

import {
  RestaurantSortBy,
  RestaurantStatus,
} from "@/api/admin/type/admin/types-api";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, SlidersHorizontal } from "lucide-react";

export const restaurantStatuses = [
  "All",
  "active",
  "pending",
  "suspended",
  "rejected",
];

export type RestaurantStatusFilter = RestaurantStatus | "All";

export type RestaurantSortOption = RestaurantSortBy;

const sortLabels: Record<string, string> = {
  newest: "Newest",
  name: "Restaurant Name",
  "highest-rating": "Highest Rating",
};

type RestaurantFiltersProps = {
  activeStatus: RestaurantStatusFilter;
  onStatusChange: (status: RestaurantStatusFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
  sortBy: RestaurantSortOption;
  onSortChange: (value: RestaurantSortOption) => void;
};

export default function RestaurantFilters({
  activeStatus,
  onStatusChange,
  search,
  onSearchChange,
  sortBy,
  onSortChange,
}: RestaurantFiltersProps) {
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full min-w-0 xl:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            aria-label="Search restaurants"
            placeholder="Search Restaurants,Category"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-10 w-full min-w-0 bg-background pl-10 pr-3"
          />
        </div>
        <div
          role="group"
          aria-label="Filter restaurants by status"
          className="flex w-full min-w-0 flex-wrap gap-2 xl:flex-nowrap xl:overflow-x-auto xl:pb-1"
        >
          {restaurantStatuses.map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={activeStatus === status}
              onClick={() => onStatusChange(status as RestaurantStatusFilter)}
              className={`inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors sm:px-4 ${
                activeStatus === status
                  ? "bg-orange-600 font-semibold text-white shadow-sm"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              {status !== "All"
                ? status.charAt(0).toUpperCase() + status.slice(1)
                : status}
            </button>
          ))}
        </div>
        <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
          <SlidersHorizontal className="size-4 shrink-0 text-muted-foreground" />
          <Select
            value={sortBy}
            items={sortLabels}
            onValueChange={(value) =>
              onSortChange(value as RestaurantSortOption)
            }
          >
            <SelectTrigger
              aria-label="Sort restaurants"
              className="h-10 w-full min-w-0 sm:w-40"
            >
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="name">Restaurant Name</SelectItem>
              <SelectItem value="highest-rating">Highest Rating</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
