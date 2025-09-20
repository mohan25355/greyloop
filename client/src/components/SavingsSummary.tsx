import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

interface SavingsData {
  id: string;
  date: string;
  waterSaved: number;
  moneySaved: number;
  monthlyWaterSaved: number;
  monthlyMoneySaved: number;
}

interface SavingsSummaryProps {
  data?: {
    waterSaved: number;
    moneySaved: number;
    monthlyWaterSaved: number;
    monthlyMoneySaved: number;
  };
}

export default function SavingsSummary({ data }: SavingsSummaryProps) {
  const { data: monthlySavings } = useQuery<SavingsData[]>({
    queryKey: ["/api/savings/monthly"],
  });

  // Calculate totals from monthly data if available
  const totalMonthlyWater = monthlySavings?.reduce((sum: number, saving: any) => sum + saving.waterSaved, 0) || 0;
  const totalMonthlyMoney = monthlySavings?.reduce((sum: number, saving: any) => sum + saving.moneySaved, 0) || 0;

  const monthlyWaterSaved = data?.monthlyWaterSaved || totalMonthlyWater;
  const monthlyMoneySaved = data?.monthlyMoneySaved || totalMonthlyMoney;

  const equivalentBottles = Math.round(monthlyWaterSaved / 30); // Assuming 1L bottles per day

  return (
    <Card className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl text-white">
      <CardContent className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <TrendingUp className="text-2xl w-6 h-6" />
          <h3 className="text-lg font-semibold">Monthly Savings</h3>
        </div>
        <div className="space-y-4">
          <div>
            <p className="text-sm opacity-90">Water Saved</p>
            <p className="text-3xl font-bold" data-testid="text-monthly-water-saved">
              {Math.round(monthlyWaterSaved).toLocaleString()}L
            </p>
          </div>
          <div>
            <p className="text-sm opacity-90">Money Saved</p>
            <p className="text-2xl font-bold" data-testid="text-monthly-money-saved">
              ₹{monthlyMoneySaved.toFixed(2)}
            </p>
          </div>
          <div className="pt-2 border-t border-white/20">
            <p className="text-sm opacity-90">Equivalent to</p>
            <p className="text-sm font-medium" data-testid="text-equivalent-bottles">
              {equivalentBottles > 0 ? `${equivalentBottles} full water bottles per day` : 'No data available'}
            </p>
          </div>
          {monthlyWaterSaved > 0 && (
            <div className="pt-2">
              <p className="text-xs opacity-75">
                Environmental Impact: Reduced strain on municipal water supply
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
