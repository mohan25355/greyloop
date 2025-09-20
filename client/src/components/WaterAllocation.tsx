import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Bath, Wind, Sprout, RefreshCw } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface WaterAllocationProps {
  data?: {
    flushAllocation: number;
    coolerAllocation: number;
    gardenAllocation: number;
    totalAllocated: number;
    phSafe: boolean;
    optimizationScore: number;
  };
}

export default function WaterAllocation({ data }: WaterAllocationProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: todayAllocation, isLoading } = useQuery({
    queryKey: ["/api/allocation/today"],
    initialData: data,
  });

  const optimizeAllocationMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/allocation/optimize"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/allocation/today"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/overview"] });
      toast({
        title: "Allocation Optimized",
        description: "Water allocation has been optimized based on current conditions.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to optimize water allocation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleOptimizeAllocation = () => {
    optimizeAllocationMutation.mutate();
  };

  const allocation = todayAllocation || {
    flushAllocation: 0,
    coolerAllocation: 0,
    gardenAllocation: 0,
    totalAllocated: 0,
    phSafe: false,
    optimizationScore: 0
  };

  const remainingWater = Math.max(0, 80 - allocation.totalAllocated); // Assuming 80L tank capacity

  const allocationItems = [
    {
      icon: Bath,
      name: "Toilet Flush",
      amount: allocation.flushAllocation,
      priority: "High Priority",
      color: "blue",
      percentage: allocation.totalAllocated > 0 ? (allocation.flushAllocation / allocation.totalAllocated) * 100 : 0
    },
    {
      icon: Wind,
      name: "Air Cooler",
      amount: allocation.coolerAllocation,
      priority: allocation.phSafe ? "pH Safe" : "pH Warning",
      color: "cyan",
      percentage: allocation.totalAllocated > 0 ? (allocation.coolerAllocation / allocation.totalAllocated) * 100 : 0
    },
    {
      icon: Sprout,
      name: "Garden",
      amount: allocation.gardenAllocation,
      priority: "Optimal pH",
      color: "green",
      percentage: allocation.totalAllocated > 0 ? (allocation.gardenAllocation / allocation.totalAllocated) * 100 : 0
    }
  ];

  if (isLoading) {
    return (
      <Card className="bg-card rounded-xl shadow-sm border border-border">
        <CardHeader className="p-6 border-b border-border">
          <CardTitle className="text-lg font-semibold text-foreground">
            Today's Water Allocation
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="text-center space-y-3">
                  <div className="w-20 h-20 bg-muted rounded-full mx-auto"></div>
                  <div className="h-4 bg-muted rounded w-24 mx-auto"></div>
                  <div className="h-6 bg-muted rounded w-16 mx-auto"></div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card rounded-xl shadow-sm border border-border">
      <CardHeader className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-foreground">
              Today's Water Allocation
            </CardTitle>
            <p className="text-muted-foreground text-sm mt-1">
              Optimized distribution based on pH levels and priorities
            </p>
          </div>
          <Button
            onClick={handleOptimizeAllocation}
            disabled={optimizeAllocationMutation.isPending}
            size="sm"
            data-testid="button-optimize-allocation"
          >
            {optimizeAllocationMutation.isPending ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            Optimize
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {allocationItems.map((item, index) => (
            <div key={index} className="text-center">
              <div className={`w-20 h-20 bg-${item.color}-100 rounded-full flex items-center justify-center mx-auto mb-3`}>
                <item.icon className={`text-${item.color}-600 text-2xl w-8 h-8`} />
              </div>
              <h4 className="font-medium text-foreground" data-testid={`text-${item.name.toLowerCase().replace(' ', '-')}-name`}>
                {item.name}
              </h4>
              <p className={`text-2xl font-bold text-${item.color}-600 mt-2`} data-testid={`text-${item.name.toLowerCase().replace(' ', '-')}-amount`}>
                {Math.round(item.amount)}L
              </p>
              <p className="text-muted-foreground text-sm">{item.priority}</p>
              <div className="mt-3 w-full bg-muted rounded-full h-2">
                <div 
                  className={`bg-${item.color}-600 h-2 rounded-full transition-all duration-300`}
                  style={{ width: `${item.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
        
        <Card className="mt-6 bg-accent">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="font-medium text-accent-foreground">Total Allocated:</span>
              <span className="text-lg font-bold text-accent-foreground" data-testid="text-total-allocated">
                {Math.round(allocation.totalAllocated)}L
              </span>
            </div>
            <div className="flex items-center justify-between mt-1">
              <span className="text-sm text-muted-foreground">Remaining in tank:</span>
              <span className="text-sm font-medium text-muted-foreground" data-testid="text-remaining-water">
                {Math.round(remainingWater)}L
              </span>
            </div>
            {allocation.optimizationScore > 0 && (
              <div className="flex items-center justify-between mt-1">
                <span className="text-sm text-muted-foreground">Optimization Score:</span>
                <span className="text-sm font-medium text-green-600">
                  {Math.round(allocation.optimizationScore * 100)}%
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
