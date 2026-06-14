import { describe, it, expect } from "vitest";
import { nextWorkdays, isUtcWeekend } from "@/lib/dates";

const utc = (s: string) => new Date(`${s}T00:00:00.000Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);

describe("isUtcWeekend", () => {
  it("flags Saturday and Sunday", () => {
    expect(isUtcWeekend(utc("2026-06-20"))).toBe(true); // Sat
    expect(isUtcWeekend(utc("2026-06-21"))).toBe(true); // Sun
    expect(isUtcWeekend(utc("2026-06-19"))).toBe(false); // Fri
    expect(isUtcWeekend(utc("2026-06-22"))).toBe(false); // Mon
  });
});

describe("nextWorkdays", () => {
  it("skips weekends when counting days", () => {
    // 3 working days from Fri 2026-06-19 => Fri, Mon, Tue.
    const days = nextWorkdays(utc("2026-06-19"), 3).map(iso);
    expect(days).toEqual(["2026-06-19", "2026-06-22", "2026-06-23"]);
  });

  it("never returns a weekend day", () => {
    const days = nextWorkdays(utc("2026-06-20"), 5); // start on a Saturday
    for (const d of days) expect(isUtcWeekend(d)).toBe(false);
    expect(days).toHaveLength(5);
  });
});
