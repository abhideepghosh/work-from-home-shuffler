import { describe, it, expect } from "vitest";
import { addWeeks } from "date-fns";
import { generateSchedule, type ManualEntry } from "@/lib/schedule";
import { HORIZON_WEEKS, firstUpcomingMonday, weekKeyOf } from "@/lib/dates";

// Fixed anchor (a Wednesday) so tests are deterministic.
const FROM = new Date("2026-06-10T00:00:00Z");

function emp(id: string, addedDate: Date) {
  return { id, addedDate };
}

/** Count generated weeks per employee (5 day-entries == 1 week). */
function weeksByEmployee(entries: { employeeId: string }[]) {
  const days = new Map<string, number>();
  for (const e of entries) days.set(e.employeeId, (days.get(e.employeeId) ?? 0) + 1);
  const weeks = new Map<string, number>();
  for (const [id, d] of days) weeks.set(id, d / 5);
  return weeks;
}

describe("generateSchedule", () => {
  it("returns nothing when quota is 0 or there are no employees", () => {
    expect(
      generateSchedule({ employees: [], quota: 2, from: FROM })
    ).toHaveLength(0);
    expect(
      generateSchedule({
        employees: [emp("a", FROM)],
        quota: 0,
        from: FROM,
      })
    ).toHaveLength(0);
  });

  it("emits 5 weekday entries per assigned week", () => {
    const entries = generateSchedule({
      employees: [emp("a", new Date("2020-01-01T00:00:00Z"))],
      quota: 1,
      from: FROM,
    });
    // 1 employee, quota 1 => assigned every week => 26 weeks * 5 days.
    expect(entries).toHaveLength(HORIZON_WEEKS * 5);
    // Each week shares a weekKey with exactly 5 entries.
    const byWeek = new Map<string, number>();
    for (const e of entries) byWeek.set(e.weekKey, (byWeek.get(e.weekKey) ?? 0) + 1);
    for (const count of byWeek.values()) expect(count).toBe(5);
  });

  it("distributes weeks roughly equally across eligible employees", () => {
    const old = new Date("2020-01-01T00:00:00Z");
    const employees = [emp("a", old), emp("b", old), emp("c", old), emp("d", old)];
    const entries = generateSchedule({ employees, quota: 2, from: FROM });

    const weeks = weeksByEmployee(entries);
    // Total slots = 26 weeks * 2 = 52, across 4 employees => 13 each.
    const values = [...weeks.values()];
    expect(values.reduce((a, b) => a + b, 0)).toBe(HORIZON_WEEKS * 2);
    const max = Math.max(...values);
    const min = Math.min(...values);
    expect(max - min).toBeLessThanOrEqual(1); // balanced
  });

  it("never assigns more than `quota` employees in a week", () => {
    const old = new Date("2020-01-01T00:00:00Z");
    const employees = ["a", "b", "c", "d", "e"].map((id) => emp(id, old));
    const entries = generateSchedule({ employees, quota: 2, from: FROM });
    const perWeek = new Map<string, Set<string>>();
    for (const e of entries) {
      if (!perWeek.has(e.weekKey)) perWeek.set(e.weekKey, new Set());
      perWeek.get(e.weekKey)!.add(e.employeeId);
    }
    for (const set of perWeek.values()) expect(set.size).toBeLessThanOrEqual(2);
  });

  it("makes a newly-added employee eligible from the first horizon week", () => {
    const old = new Date("2020-01-01T00:00:00Z");
    const newHire = emp("new", FROM); // added "today" — eligible immediately now
    const entries = generateSchedule({
      employees: [emp("a", old), emp("b", old), newHire],
      quota: 3, // everyone fits every week
      from: FROM,
    });

    const firstWeekKey = weekKeyOf(firstUpcomingMonday(FROM));
    const newHireFirstWeek = entries.filter(
      (e) => e.employeeId === "new" && e.weekKey === firstWeekKey
    );
    // The new hire works the full first week (5 weekdays) — no month delay.
    expect(newHireFirstWeek).toHaveLength(5);
  });

  it("manual overrides do not reduce the generated count", () => {
    const old = new Date("2020-01-01T00:00:00Z");
    const employees = [emp("a", old), emp("b", old), emp("c", old)];

    // "c" is manually added to ONE day of the first horizon week.
    const firstMonday = firstUpcomingMonday(FROM);
    const manualWeekKey = weekKeyOf(firstMonday);
    const existingManual: ManualEntry[] = [
      { employeeId: "c", date: firstMonday, weekKey: manualWeekKey },
    ];

    const entries = generateSchedule({
      employees,
      quota: 2,
      from: FROM,
      existingManual,
    });

    const firstWeek = entries.filter((e) => e.weekKey === manualWeekKey);
    // Still 2 generated people across a full Mon–Fri week => 10 entries.
    expect(firstWeek).toHaveLength(10);
    const people = new Set(firstWeek.map((e) => e.employeeId));
    expect(people.size).toBe(2);
    // The manually-added person is NOT among the generated picks for that week.
    expect(people.has("c")).toBe(false);
  });

  it("follows the preference rotation and repeats the cycle", () => {
    const old = new Date("2020-01-01T00:00:00Z");
    const entries = generateSchedule({
      employees: [emp("a", old), emp("b", old)],
      quota: 1,
      from: FROM,
      preference: [["a"], ["b"]], // Week 1 -> a, Week 2 -> b, repeat
    });

    const m0 = firstUpcomingMonday(FROM);
    const peopleOn = (monday: Date) =>
      new Set(
        entries
          .filter((e) => e.weekKey === weekKeyOf(monday))
          .map((e) => e.employeeId)
      );

    expect(peopleOn(m0)).toEqual(new Set(["a"])); // week 1
    expect(peopleOn(addWeeks(m0, 1))).toEqual(new Set(["b"])); // week 2
    expect(peopleOn(addWeeks(m0, 2))).toEqual(new Set(["a"])); // cycle repeats
    expect(peopleOn(addWeeks(m0, 3))).toEqual(new Set(["b"]));
  });

  it("pins preference people and fairly fills the remaining slots", () => {
    const old = new Date("2020-01-01T00:00:00Z");
    const entries = generateSchedule({
      employees: [emp("a", old), emp("b", old), emp("c", old)],
      quota: 2,
      from: FROM,
      preference: [["a"]], // a is pinned every week; 1 slot left to fill fairly
    });

    // "a" appears every single week (full Mon–Fri).
    const aWeeks = new Set(
      entries.filter((e) => e.employeeId === "a").map((e) => e.weekKey)
    );
    expect(aWeeks.size).toBe(HORIZON_WEEKS);

    // Every week has exactly 2 distinct people, always including "a".
    const byWeek = new Map<string, Set<string>>();
    for (const e of entries) {
      if (!byWeek.has(e.weekKey)) byWeek.set(e.weekKey, new Set());
      byWeek.get(e.weekKey)!.add(e.employeeId);
    }
    for (const set of byWeek.values()) {
      expect(set.size).toBe(2);
      expect(set.has("a")).toBe(true);
    }

    // The fair fill keeps b and c balanced.
    const weeksByEmployee = (id: string) =>
      new Set(entries.filter((e) => e.employeeId === id).map((e) => e.weekKey))
        .size;
    expect(Math.abs(weeksByEmployee("b") - weeksByEmployee("c"))).toBeLessThanOrEqual(1);
  });
});
