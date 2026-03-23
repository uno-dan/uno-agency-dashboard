interface MetricTileProps {
  label: string;
  value: string;
  sub?: string;
  colour?: "default" | "accent" | "positive" | "warning" | "negative";
}

const colourMap = {
  default: "text-text-primary",
  accent: "text-accent",
  positive: "text-positive",
  warning: "text-warning",
  negative: "text-negative",
};

export function MetricTile({ label, value, sub, colour = "default" }: MetricTileProps) {
  return (
    <div className="rounded-lg border border-border bg-surface p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
        {label}
      </p>
      <p className={`mt-2 font-display text-3xl leading-none ${colourMap[colour]}`}>
        {value}
      </p>
      {sub && <p className="mt-1 text-[11px] text-muted">{sub}</p>}
    </div>
  );
}
