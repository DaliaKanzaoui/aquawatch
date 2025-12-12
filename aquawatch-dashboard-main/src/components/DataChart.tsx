import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface DataPoint {
  time: string;
  pH?: number;
  turbidity?: number;
  temperature?: number;
  tds?: number;
}

interface DataChartProps {
  data: DataPoint[];
  lines: {
    key: keyof DataPoint;
    name: string;
    color: string;
  }[];
}

const DataChart = ({ data, lines }: DataChartProps) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis 
          dataKey="time" 
          className="text-xs"
          stroke="hsl(var(--muted-foreground))"
        />
        <YAxis 
          className="text-xs"
          stroke="hsl(var(--muted-foreground))"
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "var(--radius)",
          }}
        />
        <Legend />
        {lines.map((line) => (
          <Line
            key={line.key as string}
            type="monotone"
            dataKey={line.key as string}
            name={line.name}
            stroke={line.color}
            strokeWidth={2}
            dot={false}
            animationDuration={1000}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
};

export default DataChart;
