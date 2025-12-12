import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface DataRow {
  timestamp: string;
  pH: number;
  turbidity: number;
  temperature: number;
  tds: number;
}

interface DataTableProps {
  data: DataRow[];
}

const DataTable = ({ data }: DataTableProps) => {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Timestamp</TableHead>
            <TableHead className="text-right">pH</TableHead>
            <TableHead className="text-right">Turbidité (NTU)</TableHead>
            <TableHead className="text-right">Température (°C)</TableHead>
            <TableHead className="text-right">TDS (ppm)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row, index) => (
            <TableRow key={index}>
              <TableCell className="font-medium">{row.timestamp}</TableCell>
              <TableCell className="text-right">{row.pH.toFixed(2)}</TableCell>
              <TableCell className="text-right">{row.turbidity.toFixed(1)}</TableCell>
              <TableCell className="text-right">{row.temperature.toFixed(1)}</TableCell>
              <TableCell className="text-right">{row.tds.toFixed(0)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default DataTable;
