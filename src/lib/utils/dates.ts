import { format, startOfMonth, endOfMonth, subDays } from "date-fns";

const AEST_OFFSET_MS = 10 * 60 * 60 * 1000;

export function toAEST(date: Date): Date {
  return new Date(date.getTime() + AEST_OFFSET_MS);
}

export function aestDateKey(timestampMs: number): string {
  const aest = toAEST(new Date(timestampMs));
  return formatDateKey(aest);
}

export function formatDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function getMonthRange(year: number, month: number): { start: string; end: string } {
  const date = new Date(year, month, 1);
  return {
    start: formatDateKey(startOfMonth(date)),
    end: formatDateKey(endOfMonth(date)),
  };
}

export function getLookbackRange(days: number, from: Date = new Date()): { start: string; end: string } {
  const end = subDays(from, 1);
  const start = subDays(from, days);
  return {
    start: formatDateKey(start),
    end: formatDateKey(end),
  };
}

export function getCurrentMonthRange(): { start: string; end: string } {
  const now = toAEST(new Date());
  return getMonthRange(now.getFullYear(), now.getMonth());
}
