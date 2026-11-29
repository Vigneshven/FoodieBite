"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const statuses = [
  "All",
  "Pending",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export type OrderStatusFilter = (typeof statuses)[number];

type OrderFiltersProps = {
  activeStatus: OrderStatusFilter;
  onStatusChange: (status: OrderStatusFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
};

export default function OrderFilters({
  activeStatus,
  onStatusChange,
  search,
  onSearchChange,
}: OrderFiltersProps) {
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5">
      <div className="relative w-full min-w-0 sm:max-w-sm">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          aria-label="Search orders or customers"
          placeholder="Search Orders,Customers"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-10 w-full min-w-0 bg-background pl-10 pr-3 text-sm"
        />
      </div>
      <div
        role="group"
        aria-label="Filter orders by status"
        className="flex w-full min-w-0 gap-2 overflow-x-auto pb-1"
      >
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={activeStatus === status}
            onClick={() => onStatusChange(status)}
            className={`inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors sm:px-4 ${
              activeStatus === status
                ? "bg-orange-600 font-semibold text-white"
                : "text-foreground hover:bg-muted"
            }`}
          >
            {status}
          </button>
        ))}
      </div>
    </div>
  );
}
