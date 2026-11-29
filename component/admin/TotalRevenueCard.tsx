import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IndianRupee, TrendingUp } from "lucide-react";

type TotalRevenueCardProps = {
  totalRevenue: number;
};

export default function TotalRevenueCard({
  totalRevenue,
}: TotalRevenueCardProps) {
  return (
    <Card className="border-gray-200 shadow-sm">
      <CardHeader className="flex items-center justify-between gap-2 pb-2">
        <CardTitle className="min-w-0 truncate text-sm font-medium text-gray-500">
          Total Revenue
        </CardTitle>
        <div className="shrink-0 rounded-lg bg-orange-50 p-2">
          <IndianRupee className="h-5 w-5 text-orange-500" />
        </div>
      </CardHeader>

      <CardContent>
        <div className="text-2xl font-bold tabular-nums text-gray-900 sm:text-3xl">
          ₹{totalRevenue}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <TrendingUp className="h-4 w-4 shrink-0 text-green-600" />
          <span className="min-w-0 break-words text-xs font-medium text-green-600">
            Revenue Overview
          </span>
          <span className="min-w-0 break-words text-xs text-gray-400">
            All time
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
