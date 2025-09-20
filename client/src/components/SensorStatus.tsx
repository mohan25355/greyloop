import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SensorReading {
  id: string;
  tankLevel: number;
  phLevel: number;
  waterQuality: string;
  timestamp: string;
}

export default function SensorStatus() {
  const { data: latestReading } = useQuery<SensorReading>({
    queryKey: ["/api/sensors/latest"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const sensors = [
    {
      name: "pH Sensor",
      status: latestReading ? "online" : "offline",
      lastUpdate: latestReading?.timestamp
    },
    {
      name: "Level Sensor",
      status: latestReading ? "online" : "offline",
      lastUpdate: latestReading?.timestamp
    },
    {
      name: "IoT Gateway",
      status: latestReading ? "connected" : "disconnected",
      lastUpdate: latestReading?.timestamp
    },
    {
      name: "Flow Meter",
      status: "calibrating",
      lastUpdate: new Date().toISOString()
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "online":
      case "connected":
        return "text-green-600";
      case "calibrating":
        return "text-amber-600";
      case "offline":
      case "disconnected":
      default:
        return "text-red-600";
    }
  };

  const getStatusDot = (status: string) => {
    switch (status.toLowerCase()) {
      case "online":
      case "connected":
        return "bg-green-500 animate-pulse";
      case "calibrating":
        return "bg-amber-500";
      case "offline":
      case "disconnected":
      default:
        return "bg-red-500";
    }
  };

  return (
    <Card className="bg-card rounded-xl shadow-sm border border-border">
      <CardHeader className="p-6 border-b border-border">
        <CardTitle className="text-lg font-semibold text-foreground">
          Sensor Status
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {sensors.map((sensor, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${getStatusDot(sensor.status)}`}></div>
              <span className="text-sm text-foreground" data-testid={`text-sensor-${sensor.name.toLowerCase().replace(' ', '-')}`}>
                {sensor.name}
              </span>
            </div>
            <Badge 
              variant={sensor.status === "online" || sensor.status === "connected" ? "default" : "secondary"}
              className={getStatusColor(sensor.status)}
              data-testid={`badge-${sensor.name.toLowerCase().replace(' ', '-')}-status`}
            >
              {sensor.status.charAt(0).toUpperCase() + sensor.status.slice(1)}
            </Badge>
          </div>
        ))}
        
        {latestReading && (
          <div className="pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Last sensor update: {new Date(latestReading.timestamp).toLocaleString()}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
