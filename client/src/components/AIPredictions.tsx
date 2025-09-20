import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Lightbulb, TrendingUp, Leaf, RefreshCw } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Prediction {
  id: string;
  date: string;
  predictedUsage: number;
  predictedAvailability: number;
  confidence: number;
  createdAt: string;
}

export default function AIPredictions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: predictions, isLoading } = useQuery<Prediction[]>({
    queryKey: ["/api/predictions"],
  });

  const generatePredictionsMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/predictions/generate"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/predictions"] });
      toast({
        title: "Predictions Generated",
        description: "AI predictions have been updated with latest data.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate predictions. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGeneratePredictions = () => {
    generatePredictionsMutation.mutate();
  };

  const getDayName = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  };

  const getMaxUsage = () => {
    if (!predictions || predictions.length === 0) return 80;
    return Math.max(...predictions.map((p: any) => p.predictedUsage));
  };

  const maxUsage = getMaxUsage();

  return (
    <Card className="bg-card rounded-xl shadow-sm border border-border">
      <CardHeader className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground">
            AI Water Usage Predictions
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
              AI Powered
            </Badge>
            <Button
              onClick={handleGeneratePredictions}
              disabled={generatePredictionsMutation.isPending}
              size="sm"
              variant="outline"
              data-testid="button-generate-predictions"
            >
              {generatePredictionsMutation.isPending ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Update
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Next 7 Days Forecast</h4>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex items-center justify-between py-2">
                      <div className="h-4 bg-muted rounded w-20"></div>
                      <div className="flex items-center space-x-3">
                        <div className="w-20 h-2 bg-muted rounded"></div>
                        <div className="h-4 bg-muted rounded w-12"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : predictions && predictions.length > 0 ? (
              <div className="space-y-3" data-testid="predictions-list">
                {predictions.slice(0, 7).map((prediction: any, index: number) => (
                  <div key={prediction.id || index} className="flex items-center justify-between py-2">
                    <span className="text-sm text-muted-foreground">
                      {getDayName(prediction.date)}
                    </span>
                    <div className="flex items-center space-x-3">
                      <div className="w-20">
                        <Progress 
                          value={(prediction.predictedUsage / maxUsage) * 100}
                          className="h-2"
                        />
                      </div>
                      <span className="text-sm font-medium text-foreground min-w-[40px]">
                        {Math.round(prediction.predictedUsage)}L
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({Math.round(prediction.confidence * 100)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-muted-foreground text-sm">No predictions available</p>
                <Button
                  onClick={handleGeneratePredictions}
                  size="sm"
                  className="mt-2"
                  data-testid="button-initial-predictions"
                >
                  Generate Predictions
                </Button>
              </div>
            )}
          </div>
          
          <Card className="bg-muted">
            <CardContent className="p-4">
              <h4 className="font-medium text-foreground mb-3">AI Insights</h4>
              <div className="space-y-3 text-sm">
                <div className="flex items-start space-x-2">
                  <Lightbulb className="text-yellow-500 mt-0.5 w-4 h-4" />
                  <p className="text-muted-foreground">
                    Peak usage predicted on Tuesday morning. Consider pre-filling backup reserves.
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <TrendingUp className="text-green-500 mt-0.5 w-4 h-4" />
                  <p className="text-muted-foreground">
                    Overall efficiency up 15% this week compared to last month.
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <Leaf className="text-green-600 mt-0.5 w-4 h-4" />
                  <p className="text-muted-foreground">
                    Optimal conditions for garden irrigation between 6-8 AM.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </Card>
  );
}
