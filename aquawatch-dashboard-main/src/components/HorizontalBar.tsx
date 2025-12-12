import { cn } from "@/lib/utils";

interface HorizontalBarProps {
  value: number;
  min: number;
  max: number;
  status: "excellent" | "good" | "warning" | "danger";
  segments?: { threshold: number; color: string }[];
}

const HorizontalBar = ({ value, min, max, status, segments }: HorizontalBarProps) => {
  const percentage = ((value - min) / (max - min)) * 100;

  const statusColors = {
    excellent: "bg-status-excellent",
    good: "bg-status-good",
    warning: "bg-status-warning",
    danger: "bg-status-danger",
  };

  return (
    <div className="space-y-2">
      <div className="relative h-4 w-full overflow-hidden rounded-full bg-muted/30">
        <div
          className={cn(
            "h-full transition-all duration-1000 rounded-full",
            statusColors[status]
          )}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};

export default HorizontalBar;
