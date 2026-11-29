import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag, TrendingUp } from "lucide-react";

type TotalOrderProps = {
  totalOrders: number;
};

export default function TotalOrderCard({ totalOrders }: TotalOrderProps) {
  return (
    <Card className="border-gray-200 shadow-sm">
      <CardHeader className="flex items-center justify-between gap-2 pb-2">
        <CardTitle className="min-w-0 truncate text-sm font-medium text-gray-500">
          Total Orders
        </CardTitle>
        <div className="shrink-0 rounded-lg bg-blue-50 p-2">
          <ShoppingBag className="h-5 w-5 text-orange-500" />
        </div>
      </CardHeader>

      <CardContent>
        <div className="text-2xl font-bold tabular-nums text-gray-900 sm:text-3xl">
          {totalOrders}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <TrendingUp className="h-4 w-4 shrink-0 text-green-600" />
          <span className="shrink-0 text-xs font-medium text-green-600">
            +40%
          </span>
          <span className="min-w-0 break-words text-xs text-gray-400">
            Compared to last month
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
