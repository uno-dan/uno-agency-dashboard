import { describe, expect, test } from "vitest";
import { toAEST, getMonthRange, getLookbackRange, formatDateKey } from "@/lib/utils/dates";

describe("toAEST", () => {
  test("converts UTC to AEST (UTC+10)", () => {
    const utc = new Date("2026-03-15T14:00:00Z");
    const aest = toAEST(utc);
    expect(aest.getDate()).toBe(16);
  });
});

describe("getMonthRange", () => {
  test("returns first and last day of given month", () => {
    const { start, end } = getMonthRange(2026, 2);
    expect(start).toBe("2026-03-01");
    expect(end).toBe("2026-03-31");
  });
});

describe("getLookbackRange", () => {
  test("returns range ending yesterday, starting N days back", () => {
    const { start, end } = getLookbackRange(5, new Date("2026-03-23"));
    expect(start).toBe("2026-03-18");
    expect(end).toBe("2026-03-22");
  });
});

describe("formatDateKey", () => {
  test("formats date as YYYY-MM-DD", () => {
    expect(formatDateKey(new Date("2026-03-15"))).toBe("2026-03-15");
  });
});
