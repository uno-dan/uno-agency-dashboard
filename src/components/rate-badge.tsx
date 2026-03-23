import { rateQuality, type RateQuality } from "@/lib/utils/formatting";
import { RATE_COLOURS } from "@/lib/utils/constants";

interface RateBadgeProps {
  rate: number;
}

const labels: Record<RateQuality, string> = {
  healthy: "Healthy",
  watch: "Watch",
  underwater: "Underwater",
};

export function RateBadge({ rate }: RateBadgeProps) {
  const quality = rateQuality(rate);
  const colour = RATE_COLOURS[quality];

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide"
      style={{ color: colour, backgroundColor: `${colour}15` }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: colour }}
      />
      ${Math.round(rate)}/hr &middot; {labels[quality]}
    </span>
  );
}
