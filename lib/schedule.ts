import {
  HORIZON_WEEKS,
  horizonWeeks,
  localDayToUtc,
  weekKeyOf,
  workdaysOf,
} from "@/lib/dates";

export interface SchedEmployee {
  id: string;
  addedDate: Date;
}

export interface ManualEntry {
  employeeId: string;
  date: Date;
  weekKey: string;
}

export interface GeneratedEntry {
  employeeId: string;
  date: Date; // UTC midnight
  weekKey: string;
  type: "Generated";
}

export interface GenerateInput {
  employees: SchedEmployee[];
  quota: number;
  /** Generation anchor (usually "now"). */
  from: Date;
  weeks?: number;
  /** Existing Manual_Override entries within the horizon (preserved & respected). */
  existingManual?: ManualEntry[];
  /**
   * Optional rotation preference: an ordered list of week-buckets, each holding
   * the employee ids that should WFH that week. The cycle repeats across the
   * whole horizon (week i uses bucket i % preference.length). Empty/partial
   * buckets are topped up by the fair algorithm. Omit for fully-fair output.
   */
  preference?: string[][];
}

/**
 * Distribute WFH *weeks* across employees over the horizon.
 *
 * - Generation starts from the coming Monday (see `horizonWeeks`). Every current
 *   employee is eligible immediately — there is no month delay.
 * - Each generated week assigns exactly `quota` employees a full work-week
 *   (capped at the number of available employees).
 * - **Preference (optional):** an ordered list of week-buckets defines a rotation
 *   that repeats across the horizon (week i → bucket i % length). Those people
 *   are pinned for the week; any remaining slots are filled fairly.
 * - **Fairness fill:** remaining slots each week go to the employees with the
 *   fewest generated weeks so far (pinned weeks count), with a rotating
 *   tie-break so the same person isn't always chosen first.
 * - Manual overrides are independent/extra: an employee with a manual day in a
 *   week is excluded from that week's pick, so manual stays additive & clash-free.
 *
 * Pure & deterministic — no DB access, fully unit-testable.
 */
export function generateSchedule({
  employees,
  quota,
  from,
  weeks = HORIZON_WEEKS,
  existingManual = [],
  preference,
}: GenerateInput): GeneratedEntry[] {
  if (quota <= 0 || employees.length === 0) return [];

  const weekMondays = horizonWeeks(from, weeks);

  // Generated-weeks tally per employee (fairness). Manual overrides do NOT seed
  // this — they must not affect how many generated weeks anyone receives.
  const counts = new Map<string, number>();
  const byId = new Map<string, SchedEmployee>();
  for (const e of employees) {
    counts.set(e.id, 0);
    byId.set(e.id, e);
  }

  // Which employees already have a manual day in each week — excluded from that
  // week's generation pick so manual assignments remain additive and clash-free.
  const manualByWeek = new Map<string, Set<string>>();
  for (const m of existingManual) {
    if (!counts.has(m.employeeId)) continue; // ignore stale/removed employees
    let set = manualByWeek.get(m.weekKey);
    if (!set) {
      set = new Set();
      manualByWeek.set(m.weekKey, set);
    }
    set.add(m.employeeId);
  }

  const cycle = preference && preference.length > 0 ? preference : null;
  const cycleLen = cycle ? cycle.length : 0;

  const result: GeneratedEntry[] = [];
  const n = employees.length;

  const assign = (empId: string, monday: Date, weekKey: string) => {
    counts.set(empId, (counts.get(empId) ?? 0) + 1);
    for (const day of workdaysOf(monday)) {
      result.push({
        employeeId: empId,
        date: localDayToUtc(day),
        weekKey,
        type: "Generated",
      });
    }
  };

  weekMondays.forEach((monday, weekIndex) => {
    const weekKey = weekKeyOf(monday);
    // Employees occupied this week (manual + pinned + filled).
    const occupied = new Set<string>(manualByWeek.get(weekKey) ?? []);
    let slots = quota;

    // 1) Pin people from the preference cycle for this week.
    if (cycle) {
      const bucket = cycle[weekIndex % cycleLen] ?? [];
      for (const id of bucket) {
        if (slots <= 0) break;
        if (!byId.has(id) || occupied.has(id)) continue;
        occupied.add(id);
        assign(id, monday, weekKey);
        slots--;
      }
    }

    // 2) Fill the remaining slots fairly.
    if (slots > 0) {
      const eligible = employees.filter((e) => !occupied.has(e.id));
      eligible.sort((a, b) => {
        const ca = counts.get(a.id)!;
        const cb = counts.get(b.id)!;
        if (ca !== cb) return ca - cb;
        const ra = (employees.indexOf(a) + weekIndex) % n;
        const rb = (employees.indexOf(b) + weekIndex) % n;
        return ra - rb;
      });
      for (const emp of eligible) {
        if (slots <= 0) break;
        occupied.add(emp.id);
        assign(emp.id, monday, weekKey);
        slots--;
      }
    }
  });

  return result;
}
