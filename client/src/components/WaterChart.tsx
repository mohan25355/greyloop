import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface SensorReading {
  id: string;
  tankLevel: number;
  phLevel: number;
  waterQuality: string;
  timestamp: string;
}

interface WaterChartProps {
  data: SensorReading[];
}

export default function WaterChart({ data }: WaterChartProps) {
  // Transform data for chart
  const chartData = data
    .slice(-24) // Last 24 readings
    .reverse() // Newest first
    .map((reading, index) => ({
      time: new Date(reading.timestamp).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      }),
      tankLevel: reading.tankLevel,
      phLevel: reading.phLevel * 10, // Scale pH for better visualization
      timestamp: reading.timestamp
    }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium">{`Time: ${label}`}</p>
          <p className="text-sm text-blue-600">
            {`Tank Level: ${payload[0]?.value || 0}L`}
          </p>
          <p className="text-sm text-red-600">
            {`pH Level: ${((payload[1]?.value || 0) / 10).toFixed(1)}`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="bg-card rounded-xl shadow-sm border border-border">
      <CardHeader className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground">
            Real-time Water Levels
          </CardTitle>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              24H
            </Button>
            <Button size="sm" data-testid="button-chart-timeframe">
              7D
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              30D
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="h-80">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" opacity={0.3} />
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="tankLevel"
                  stroke="hsl(var(--primary))"
                  strokeWidth={3}
                  dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                  name="Tank Level (L)"
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="phLevel"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--chart-1))', strokeWidth: 2, r: 3 }}
                  name="pH Level (×10)"
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <div className="text-center">
                <p className="text-lg font-medium">No sensor data available</p>
                <p className="text-sm mt-2">Waiting for sensor readings...</p>
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center justify-center space-x-8 mt-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-primary rounded-full"></div>
            <span className="text-sm text-muted-foreground">Tank Level (L)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(var(--chart-1))' }}></div>
            <span className="text-sm text-muted-foreground">pH Level</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
