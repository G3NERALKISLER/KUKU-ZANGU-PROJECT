import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../api/client";
import { formatNumber } from "../utils/format";

export default function EggChart({ flockId, version }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api
      .get("/egg-collections/", { params: { flock: flockId } })
      .then(({ data }) => {
        const list = data.results ?? data;
        setRows(
          [...list]
            .sort((a, b) => a.date.localeCompare(b.date))
            .slice(-30)
            .map((r) => ({ date: r.date.slice(5), eggs: r.quantity }))
        );
      })
      .catch(() => setRows([]));
  }, [flockId, version]);

  if (rows.length === 0) return null;

  return (
    <div className="chart-card">
      <h3>Eggs collected (latest 30 records)</h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" />
          <YAxis allowDecimals={false} />
          <Tooltip formatter={(value) => [formatNumber(value), "Eggs"]} />
          <Bar dataKey="eggs" fill="#2e7d32" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}