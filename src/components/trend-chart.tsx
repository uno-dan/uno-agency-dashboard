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
  colour = "#f0b429",
  height = 200,
  label = "Hours",
}: TrendChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2733" />
        <XAxis
          dataKey="date"
          tick={{ fill: "#5a6478", fontSize: 10 }}
          tickFormatter={(d) => d.slice(8)}
          axisLine={{ stroke: "#1f2733" }}
        />
        <YAxis
          tick={{ fill: "#5a6478", fontSize: 10 }}
          axisLine={{ stroke: "#1f2733" }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#161b24",
            border: "1px solid #1f2733",
            borderRadius: 6,
            fontSize: 12,
            color: "#e8eaf0",
          }}
          formatter={(value) => [`${typeof value === "number" ? value.toFixed(1) : value}`, label]}
          labelFormatter={(label) => `Date: ${label}`}
        />
        <Bar dataKey="value" fill={colour} radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
