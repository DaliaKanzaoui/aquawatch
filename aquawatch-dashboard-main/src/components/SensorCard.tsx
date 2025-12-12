import { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SensorCardProps {
  title: string;
  value: number;
  unit: string;
  icon: ReactNode;
  status: "excellent" | "good" | "warning" | "danger";
  lastUpdate?: string;
  children?: ReactNode;
}

const SensorCard = ({
  title,
  value,
  unit,
  icon,
  status,
  lastUpdate,
  children,
}: SensorCardProps) => {
  const statusColors = {
    excellent: "text-status-excellent",
    good: "text-status-good",
    warning: "text-status-warning",
    danger: "text-status-danger",
  };

  return (
    <Card className="card-hover overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <span className={cn("text-2xl", statusColors[status])}>{icon}</span>
            {title}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className={cn("text-4xl font-bold", statusColors[status])}>
            {value.toFixed(2)}
          </div>
          <div className="text-sm text-muted-foreground mt-1">{unit}</div>
        </div>
        
        {children}
        
        {lastUpdate && (
          <div className="text-xs text-muted-foreground text-center pt-2 border-t">
            Dernière mise à jour: {lastUpdate}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SensorCard;
