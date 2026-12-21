import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney } from "../utils/format";

export default function ProfitChart({ flocks }) {
  if (flocks.length === 0) return null;

  const rows = flocks.map((f) => ({ name: f.name, profit: Number(f.profit) }));

  return (
    <div className="chart-card">
      <h3>Profit per flock</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" interval={0} />
          <YAxis tickFormatter={(v) => v.toLocaleString()} />
          <Tooltip formatter={(value) => [formatMoney(value), "Profit"]} />
          <Bar dataKey="profit">
            {rows.map((row) => (
              <Cell key={row.name} fill={row.profit < 0 ? "#c62828" : "#2e7d32"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}