import { MenuItem } from "@/api/restaurantOwner/type/types";
import { CheckCircle, Layers, Utensils, XCircle } from "lucide-react";

type MenuItemStatsProps = {
  menuItems: MenuItem[];
};

export default function MenuItemStats({ menuItems = [] }: MenuItemStatsProps) {
  const totalItems = menuItems.length;
  const availableItems = menuItems.filter((item) => item.isAvailable).length;
  const unavailableItems = totalItems - availableItems;

  const categories = new Set(
    menuItems
      .map((item) => item.category?.name)
      .filter((category): category is string => Boolean(category)),
  ).size;

  const stats = [
    {
      title: "Total Menu Items",
      value: totalItems,
      description: "Across all categories",
      icon: Utensils,
    },
    {
      title: "Available Items",
      value: availableItems,
      description: "Currently available",
      icon: CheckCircle,
    },
    {
      title: "Unavailable Items",
      value: unavailableItems,
      description: "Currently unavailable",
      icon: XCircle,
    },
    {
      title: "Categories",
      value: categories,
      description: "Organized menu categories",
      icon: Layers,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div key={stat.title} className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{stat.title}</p>

              <div className="rounded-lg bg-muted p-2">
                <Icon className="size-5 text-muted-foreground" />
              </div>
            </div>
            <h3 className="mt-4 text-2xl font-semibold">{stat.value}</h3>

            <p className="mt-1 text-xs text-muted-foreground">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
