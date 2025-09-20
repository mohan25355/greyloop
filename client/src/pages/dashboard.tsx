import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, Droplets, AlertCircle } from "lucide-react";

interface DashboardOverview {
  currentReading?: {
    id: string;
    tankLevel: number;
    phLevel: number;
    waterQuality: string;
    timestamp: string;
  };
  todayAllocation?: {
    id: string;
    date: string;
    flushAllocation: number;
    coolerAllocation: number;
    gardenAllocation: number;
    totalAllocated: number;
    phSafe: boolean;
    optimizationScore: number;
  };
  todaySavings?: {
    id: string;
    date: string;
    waterSaved: number;
    moneySaved: number;
    monthlyWaterSaved: number;
    monthlyMoneySaved: number;
  };
  activeAlerts?: Array<{
    id: string;
    type: string;
    severity: string;
    title: string;
    message: string;
    isActive: boolean;
    createdAt: string;
  }>;
  recentReadings?: Array<{
    id: string;
    tankLevel: number;
    phLevel: number;
    waterQuality: string;
    timestamp: string;
  }>;
}
import QuickStats from "@/components/QuickStats";
import WaterChart from "@/components/WaterChart";
import AIPredictions from "@/components/AIPredictions";
import WaterAllocation from "@/components/WaterAllocation";
import SensorStatus from "@/components/SensorStatus";
import AlertsPanel from "@/components/AlertsPanel";
import SavingsSummary from "@/components/SavingsSummary";
import DataUpload from "@/components/DataUpload";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Dashboard() {
  const { toast } = useToast();

  const { data: overview, isLoading } = useQuery<DashboardOverview>({
    queryKey: ["/api/dashboard/overview"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const handleSimulateWashing = async () => {
    try {
      await apiRequest("POST", "/api/simulate/washing-cycle");
      toast({
        title: "Washing Cycle Simulated",
        description: "A washing machine cycle has been simulated with greywater collection.",
      });
      // Refresh data
      window.location.reload();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to simulate washing cycle",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  const systemOnline = overview?.currentReading;

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Header Navigation */}
      <header className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Droplets className="text-primary-foreground text-sm" />
                </div>
                <h1 className="text-xl font-bold text-foreground">GreyFlow</h1>
              </div>
              <span className="text-muted-foreground text-sm">Smart Water Management</span>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <div className={`w-2 h-2 rounded-full animate-pulse ${systemOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span>{systemOnline ? 'System Online' : 'System Offline'}</span>
              </div>
              <Button
                data-testid="button-simulate-washing"
                onClick={handleSimulateWashing}
                variant="outline"
                size="sm"
                className="flex items-center space-x-2"
              >
                <Droplets className="w-4 h-4" />
                <span>Simulate Washing</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Alert Banner */}
        <div className="mb-8">
          {systemOnline ? (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>System Operating Normally</strong> - All sensors are connected and reporting data. 
                Last update: {overview?.currentReading ? new Date(overview.currentReading.timestamp).toLocaleTimeString() : 'Unknown'}
              </AlertDescription>
            </Alert>
          ) : (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                System offline - Unable to connect to sensors. Please check your connection.
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Quick Stats Overview */}
        <QuickStats data={overview} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Real-time Monitoring Chart */}
            <WaterChart data={overview?.recentReadings || []} />

            {/* AI Predictions */}
            <AIPredictions />

            {/* Water Allocation Optimizer */}
            <WaterAllocation data={overview?.todayAllocation} />
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Sensor Status */}
            <SensorStatus />

            {/* Alerts & Notifications */}
            <AlertsPanel alerts={overview?.activeAlerts || []} />

            {/* Savings Summary */}
            <SavingsSummary data={overview?.todaySavings} />

            {/* Data Upload Section */}
            <DataUpload />
          </div>
        </div>
      </main>
    </div>
  );
}
