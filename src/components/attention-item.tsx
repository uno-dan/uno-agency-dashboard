interface AttentionItemProps {
  severity: "high" | "medium" | "low";
  message: string;
}

const severityStyles = {
  high: { icon: "●", colour: "text-negative" },
  medium: { icon: "▲", colour: "text-warning" },
  low: { icon: "ℹ", colour: "text-muted" },
};

export function AttentionItem({ severity, message }: AttentionItemProps) {
  const { icon, colour } = severityStyles[severity];

  return (
    <div className="flex items-start gap-2.5 py-1.5">
      <span className={`text-xs ${colour}`}>{icon}</span>
      <p className="text-xs text-text-primary/80">{message}</p>
    </div>
  );
}
