export function msToHours(ms: number): number {
  return Math.round(ms / 36000) / 100;
}

export function formatCurrency(amount: number): string {
  return "$" + amount.toLocaleString("en-AU", { maximumFractionDigits: 0 });
}

export function formatHours(hours: number): string {
  return hours.toFixed(1);
}

export function formatPercent(value: number): string {
  return value.toFixed(1) + "%";
}

export type RateQuality = "healthy" | "watch" | "underwater";

export function rateQuality(ratePerHour: number): RateQuality {
  if (ratePerHour >= 80) return "healthy";
  if (ratePerHour >= 50) return "watch";
  return "underwater";
}
