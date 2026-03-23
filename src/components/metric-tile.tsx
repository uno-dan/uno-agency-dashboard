interface MetricTileProps {
  label: string;
  value: string;
  sub?: string;
  colour?: "default" | "accent" | "positive" | "warning" | "negative";
}

const colourMap = {
  default: "text-[#f0f0f0]",
  accent: "text-accent",
  positive: "text-positive",
  warning: "text-warning",
  negative: "text-negative",
};

export function MetricTile({ label, value, sub, colour = "default" }: MetricTileProps) {
  return (
    <div className="rounded-xl border border-[#222] bg-[#111] p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#555]">
        {label}
      </p>
      <p className={`mt-2 font-heading text-3xl font-bold leading-none tracking-tight ${colourMap[colour]}`}>
        {value}
      </p>
      {sub && <p className="mt-1.5 text-[12px] text-[#666]">{sub}</p>}
    </div>
  );
}
