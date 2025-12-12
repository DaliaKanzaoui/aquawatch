import { cn } from "@/lib/utils";

interface CircularGaugeProps {
  value: number;
  min: number;
  max: number;
  status: "excellent" | "good" | "warning" | "danger";
}

const CircularGauge = ({ value, min, max, status }: CircularGaugeProps) => {
  const percentage = ((value - min) / (max - min)) * 100;
  const rotation = (percentage / 100) * 270 - 135; // -135 to 135 degrees

  const statusColors = {
    excellent: "text-status-excellent",
    good: "text-status-good",
    warning: "text-status-warning",
    danger: "text-status-danger",
  };

  return (
    <div className="relative w-32 h-32 mx-auto">
      {/* Background circle */}
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-muted opacity-20"
        />
        {/* Progress circle */}
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeDasharray={`${(percentage / 100) * 251.2} 251.2`}
          strokeLinecap="round"
          className={cn("transition-all duration-1000", statusColors[status])}
        />
      </svg>
      
      {/* Center display */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className={cn("text-xs font-medium", statusColors[status])}>
          {Math.round(percentage)}%
        </div>
      </div>
    </div>
  );
};

export default CircularGauge;
