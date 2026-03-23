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
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
      style={{ color: colour, backgroundColor: `${colour}18` }}
    >
      {firstName}
      {hours !== undefined && (
        <span style={{ opacity: 0.7 }}>{hours.toFixed(1)}h</span>
      )}
    </span>
  );
}
