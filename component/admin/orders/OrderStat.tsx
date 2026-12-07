import { Card, CardContent } from "@/components/ui/card";
import {
  CheckCircle2,
  CookingPot,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react";

const orderStats = [
  {
    title: "Total Orders",
    value: "1000",
    change: "+12",
    description: "Compared to last month",
    icon: ShoppingBag,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-100",
    trend: "up",
    trendColor: "text-green-600",
  },
  {
    title: "Delivered",
    value: "50",
    change: "+18",
    description: "Compared to last month",
    icon: CheckCircle2,
    iconColor: "text-green-600",
    iconBg: "bg-green-100",
    trend: "up",
    trendColor: "text-green-600",
  },
  {
    title: "Preparing",
    value: "100",
    change: "+12",
    description: "Compared to last month",
    icon: CookingPot,
    iconColor: "text-orange-600",
    iconBg: "bg-orange-100",
    trend: "up",
    trendColor: "text-green-600",
  },
  {
    title: "Cancelled",
    value: "10",
    change: "-10",
    description: "Compared to last month",
    icon: XCircle,
    iconColor: "text-red-600",
    iconBg: "bg-red-100",
    trend: "down",
    trendColor: "text-red-600",
  },
];

export default function OrderStat() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {orderStats.map((item) => {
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
                    {item.value}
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
                  className={`inline-flex shrink-0 items-center gap-1 text-sm font-bold ${item.trendColor}`}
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
