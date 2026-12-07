import { RestaurantStatsData } from "@/api/admin/type/admin/types-api";
import { Card, CardContent } from "@/components/ui/card";
import {
  Ban,
  CheckCircle2,
  Clock,
  Store,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

type RestaurantStatsProps = {
  statsData: RestaurantStatsData;
};

export default function RestaurantStats({ statsData }: RestaurantStatsProps) {
  const restaurantStats = [
    {
      title: "Total Restaurants",
      value: statsData.totalRestaurants,
      change: "+2%",
      description: "Compared to last month",
      icon: Store,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-100",
      trend: "up",
      trendColor: "text-green-600",
    },
    {
      title: "Active",
      value: statsData.activeRestaurants,
      change: "+2%",
      description: "Compared to last month",
      icon: CheckCircle2,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-100",
      trend: "up",
      trendColor: "text-green-600",
    },
    {
      title: "Pending Approval",
      value: statsData.pendingApproval,
      change: "0%",
      description: "Compared to last month",
      icon: Clock,
      iconColor: "text-orange-600",
      iconBg: "bg-orange-100",
      trend: "up",
      trendColor: "text-muted-foreground",
    },
    {
      title: "Suspended",
      value: statsData.suspendedRestaurants,
      change: "-2%",
      description: "Compared to last month",
      icon: Ban,
      iconColor: "text-red-600",
      iconBg: "bg-red-100",
      trend: "down",
      trendColor: "text-red-600",
    },
    {
      title: "Rejected",
      value: statsData.rejectedApproval,
      change: "-2%",
      description: "Compared to last month",
      icon: Ban,
      iconColor: "text-red-600",
      iconBg: "bg-red-100",
      trend: "down",
      trendColor: "text-red-600",
    },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {restaurantStats.map((item) => {
        const Icon = item.icon;
        const TrendIcon = item.trend === "up" ? TrendingUp : TrendingDown;

        return (
          <Card key={item.title} className="h-full border shadow-sm">
            <CardContent className="flex h-full flex-col gap-4 p-4 sm:p-5">
              <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-semibold text-muted-foreground">
                    {item.title}
                  </p>
                  <h2 className="text-2xl font-bold tracking-tight tabular-nums text-foreground sm:text-3xl">
                    {item.value ?? 0}
                  </h2>
                </div>
                <div
                  className={`flex size-11 shrink-0 items-center justify-center rounded-full ${item.iconBg}`}
                >
                  <Icon className={`size-5 ${item.iconColor}`} />
                </div>
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1">
                <span
                  className={`inline-flex shrink-0 items-center gap-1 text-sm font-semibold ${item.trendColor}`}
                >
                  <TrendIcon className="size-4 shrink-0" />
                  {item.change}
                </span>
                <span className="min-w-0 break-words text-xs font-bold text-muted-foreground">
                  {item.description}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
