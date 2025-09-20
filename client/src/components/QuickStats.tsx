import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Droplets, FlaskConical, Coins, Award } from "lucide-react";

interface QuickStatsProps {
  data?: {
    currentReading?: {
      tankLevel: number;
      phLevel: number;
      waterQuality: string;
    };
    todaySavings?: {
      waterSaved: number;
      moneySaved: number;
    };
  };
}

export default function QuickStats({ data }: QuickStatsProps) {
  const tankLevel = data?.currentReading?.tankLevel || 0;
  const phLevel = data?.currentReading?.phLevel || 7.0;
  const waterQuality = data?.currentReading?.waterQuality || "unknown";
  const waterSaved = data?.todaySavings?.waterSaved || 0;
  const moneySaved = data?.todaySavings?.moneySaved || 0;

  const tankPercentage = Math.round((tankLevel / 80) * 100);

  const getPhStatus = (ph: number) => {
    if (ph >= 6.5 && ph <= 8.5) return { status: "Safe", variant: "default" as const };
    if (ph >= 6.0 && ph <= 9.0) return { status: "Caution", variant: "secondary" as const };
    return { status: "Unsafe", variant: "destructive" as const };
  };

  const phStatus = getPhStatus(phLevel);

  const getQualityStars = (quality: string) => {
    const ratings = { excellent: 5, good: 4, fair: 3, poor: 2, unknown: 0 };
    return ratings[quality as keyof typeof ratings] || 0;
  };

  const qualityStars = getQualityStars(waterQuality);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Tank Level */}
      <Card className="bg-card rounded-xl shadow-sm border border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Tank Level</p>
              <div className="flex items-baseline space-x-2 mt-2">
                <p className="text-2xl font-bold text-foreground" data-testid="text-tank-level">
                  {Math.round(tankLevel)}
                </p>
                <p className="text-muted-foreground text-sm">/ 80L</p>
              </div>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Droplets className="text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300" 
                style={{ width: `${tankPercentage}%` }}
                data-testid="progress-tank-level"
              ></div>
            </div>
            <p className="text-muted-foreground text-xs mt-1" data-testid="text-tank-percentage">
              {tankPercentage}% capacity
            </p>
          </div>
        </CardContent>
      </Card>

      {/* pH Level */}
      <Card className="bg-card rounded-xl shadow-sm border border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">pH Level</p>
              <div className="flex items-baseline space-x-2 mt-2">
                <p className="text-2xl font-bold text-foreground" data-testid="text-ph-level">
                  {phLevel.toFixed(1)}
                </p>
                <Badge variant={phStatus.variant} data-testid="badge-ph-status">
                  {phStatus.status}
                </Badge>
              </div>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <FlaskConical className="text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>6.5</span>
              <span>Optimal: 6.5-8.5</span>
              <span>8.5</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Today's Savings */}
      <Card className="bg-card rounded-xl shadow-sm border border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Today's Savings</p>
              <div className="flex items-baseline space-x-2 mt-2">
                <p className="text-2xl font-bold text-green-600" data-testid="text-money-saved">
                  ₹{moneySaved.toFixed(2)}
                </p>
                <p className="text-muted-foreground text-sm" data-testid="text-water-saved">
                  {Math.round(waterSaved)}L
                </p>
              </div>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Coins className="text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-muted-foreground text-xs">
              {waterSaved > 0 ? '+12% from yesterday' : 'No data available'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Greywater Quality */}
      <Card className="bg-card rounded-xl shadow-sm border border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Greywater Quality</p>
              <div className="flex items-baseline space-x-2 mt-2">
                <p className="text-2xl font-bold text-foreground capitalize" data-testid="text-water-quality">
                  {waterQuality}
                </p>
              </div>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Award className="text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex space-x-1" data-testid="stars-quality-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <div
                  key={star}
                  className={`w-2 h-2 rounded-full ${
                    star <= qualityStars ? 'bg-green-500' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
