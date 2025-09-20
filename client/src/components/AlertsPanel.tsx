import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Info, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Alert {
  id: string;
  type: string;
  severity: string;
  title: string;
  message: string;
  isActive: boolean;
  createdAt: string;
}

interface AlertsPanelProps {
  alerts: Alert[];
}

export default function AlertsPanel({ alerts }: AlertsPanelProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const dismissAlertMutation = useMutation({
    mutationFn: (alertId: string) => apiRequest("PATCH", `/api/alerts/${alertId}/dismiss`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/overview"] });
      toast({
        title: "Alert Dismissed",
        description: "The alert has been marked as resolved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to dismiss alert. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDismissAlert = (alertId: string) => {
    dismissAlertMutation.mutate(alertId);
  };

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case "error":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case "info":
        return <Info className="h-4 w-4 text-blue-500" />;
      default:
        return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
  };

  const getAlertBgColor = (severity: string) => {
    switch (severity) {
      case "error":
        return "bg-red-50 border-red-200";
      case "warning":
        return "bg-amber-50 border-amber-200";
      case "info":
        return "bg-blue-50 border-blue-200";
      default:
        return "bg-green-50 border-green-200";
    }
  };

  const getAlertTextColor = (severity: string) => {
    switch (severity) {
      case "error":
        return "text-red-800";
      case "warning":
        return "text-amber-800";
      case "info":
        return "text-blue-800";
      default:
        return "text-green-800";
    }
  };

  const getTimeAgo = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  const activeAlerts = alerts.filter(alert => alert.isActive);

  return (
    <Card className="bg-card rounded-xl shadow-sm border border-border">
      <CardHeader className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground">
            Alerts
          </CardTitle>
          {activeAlerts.length > 0 && (
            <Badge variant="destructive" data-testid="badge-active-alerts-count">
              {activeAlerts.length} Active
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {activeAlerts.length === 0 ? (
          <div className="text-center py-6">
            <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <p className="text-muted-foreground">No active alerts</p>
            <p className="text-sm text-muted-foreground">System is operating normally</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeAlerts.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                className={`flex items-start space-x-3 p-3 rounded-lg border ${getAlertBgColor(alert.severity)}`}
                data-testid={`alert-${alert.type}`}
              >
                {getAlertIcon(alert.severity)}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${getAlertTextColor(alert.severity)}`}>
                    {alert.title}
                  </p>
                  <p className={`text-xs mt-1 ${getAlertTextColor(alert.severity)} opacity-90`}>
                    {alert.message}
                  </p>
                  <p className={`text-xs mt-1 ${getAlertTextColor(alert.severity)} opacity-75`}>
                    {getTimeAgo(alert.createdAt)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDismissAlert(alert.id)}
                  disabled={dismissAlertMutation.isPending}
                  className="h-6 w-6 p-0 hover:bg-white/50"
                  data-testid={`button-dismiss-alert-${alert.id}`}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
            
            {activeAlerts.length > 5 && (
              <div className="text-center pt-2">
                <p className="text-sm text-muted-foreground">
                  +{activeAlerts.length - 5} more alerts
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
