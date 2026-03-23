interface AttentionItemProps {
  severity: "high" | "medium" | "low";
  message: string;
}

const severityConfig = {
  high: { dot: "bg-negative", text: "text-[#f0f0f0]" },
  medium: { dot: "bg-warning", text: "text-[#f0f0f0]" },
  low: { dot: "bg-[#555]", text: "text-[#a0a0a0]" },
};

export function AttentionItem({ severity, message }: AttentionItemProps) {
  const { dot, text } = severityConfig[severity];

  return (
    <div className="flex items-start gap-3 py-2">
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot}`} />
      <p className={`text-[13px] leading-relaxed ${text}`}>{message}</p>
    </div>
  );
}
