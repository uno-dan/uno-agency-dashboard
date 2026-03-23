import { MEMBER_COLOURS } from "@/lib/utils/constants";

interface TeamMemberPillProps {
  name: string;
  hours?: number;
}

export function TeamMemberPill({ name, hours }: TeamMemberPillProps) {
  const colour = MEMBER_COLOURS[name] || "#6b7280";
  const firstName = name.split(" ")[0];

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12px] font-medium"
      style={{ color: colour, backgroundColor: `${colour}15` }}
    >
      {firstName}
      {hours !== undefined && (
        <span style={{ opacity: 0.6 }}>{hours.toFixed(1)}h</span>
      )}
    </span>
  );
}
