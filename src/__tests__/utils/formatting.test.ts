import { describe, expect, test } from "vitest";
import { formatCurrency, msToHours, rateQuality } from "@/lib/utils/formatting";

describe("msToHours", () => {
  test("converts milliseconds to hours rounded to 2 decimals", () => {
    expect(msToHours(3600000)).toBe(1);
    expect(msToHours(5400000)).toBe(1.5);
    expect(msToHours(130000)).toBe(0.04);
  });
});

describe("formatCurrency", () => {
  test("formats AUD with dollar sign", () => {
    expect(formatCurrency(14605)).toBe("$14,605");
  });
});

describe("rateQuality", () => {
  test("returns healthy for >= 80", () => {
    expect(rateQuality(100)).toBe("healthy");
  });
  test("returns watch for 50-79", () => {
    expect(rateQuality(65)).toBe("watch");
  });
  test("returns underwater for < 50", () => {
    expect(rateQuality(30)).toBe("underwater");
  });
});
