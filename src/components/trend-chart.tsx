"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface TrendChartProps {
  data: Array<{ date: string; value: number }>;
  colour?: string;
  height?: number;
  label?: string;
}

export function TrendChart({
  data,
  colour = "#ff5c1a",
  height = 200,
  label = "Hours",
}: TrendChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
        <XAxis
          dataKey="date"
          tick={{ fill: "#666", fontSize: 11, fontFamily: "Inter, sans-serif" }}
          tickFormatter={(d) => d.slice(8)}
          axisLine={{ stroke: "#222" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "#666", fontSize: 11, fontFamily: "Inter, sans-serif" }}
          axisLine={{ stroke: "#222" }}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#181818",
            border: "1px solid #2e2e2e",
            borderRadius: 8,
            fontSize: 12,
            fontFamily: "Inter, sans-serif",
            color: "#f0f0f0",
            boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
          }}
          formatter={(value) => [`${typeof value === "number" ? value.toFixed(1) : value}`, label]}
          labelFormatter={(label) => `${label}`}
          cursor={{ fill: "rgba(255,255,255,0.03)" }}
        />
        <Bar dataKey="value" fill={colour} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
