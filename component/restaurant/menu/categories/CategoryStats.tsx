import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderOpen, Utensils, FolderX } from "lucide-react";

type CategoryStatsProps = {
  totalCategories: number;
  categoriesWithDishes: number;
  emptyCategories: number;
};

export default function CategoryStats({
  totalCategories,
  categoriesWithDishes,
  emptyCategories,
}: CategoryStatsProps) {
  const stats = [
    {
      title: "Total Categories",
      value: totalCategories,
      icon: FolderOpen,
      description: "All menu categories",
      iconStyle: "bg-blue-100 text-blue-600",
    },
    {
      title: "Categories With Dishes",
      value: categoriesWithDishes,
      icon: Utensils,
      description: "Categories containing menu items",
      iconStyle: "bg-green-100 text-green-600",
    },
    {
      title: "Empty Categories",
      value: emptyCategories,
      icon: FolderX,
      description: "Categories without menu items",
      iconStyle: "bg-orange-100 text-orange-600",
    },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title}>
            <CardHeader className="flex items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>

              <div className={`rounded-lg p-2 ${stat.iconStyle}`}>
                <Icon className="size-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value ?? 0}</div>

              <p className="mt-1 text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
