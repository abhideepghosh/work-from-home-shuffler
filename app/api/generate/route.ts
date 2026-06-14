import { dbConnect } from "@/lib/db";
import { ApiError, handle, requireSession } from "@/lib/api";
import { User } from "@/models/User";
import { Employee } from "@/models/Employee";
import { CalendarEntry } from "@/models/CalendarEntry";
import { generateSchedule } from "@/lib/schedule";
import { HORIZON_WEEKS } from "@/lib/dates";

export async function POST(req: Request) {
  return handle(async () => {
    const session = await requireSession();

    // Optional rotation preference: string[][] (Week 1 ids, Week 2 ids, ...).
    let preference: string[][] | undefined;
    try {
      const body = await req.json();
      if (Array.isArray(body?.preference)) {
        preference = body.preference
          .filter((b: unknown): b is unknown[] => Array.isArray(b))
          .map((b: unknown[]) =>
            b.filter((x: unknown): x is string => typeof x === "string")
          );
      }
    } catch {
      // No/invalid body — fall back to fully-fair generation.
    }

    await dbConnect();

    const user = await User.findById(session.userId).select("wfhQuotaPerWeek");
    if (!user) throw new ApiError(404, "User not found");

    const employees = await Employee.find({ userId: session.userId }).sort({
      addedDate: 1,
    });

    const now = new Date();

    // Clear EVERYTHING (generated + manual) first, then build a fresh schedule.
    // Keeps generation simple and avoids stale-data edge cases.
    await CalendarEntry.deleteMany({ userId: session.userId });

    const generated = generateSchedule({
      employees: employees.map((e) => ({
        id: e._id.toString(),
        addedDate: e.addedDate,
      })),
      quota: user.wfhQuotaPerWeek,
      from: now,
      weeks: HORIZON_WEEKS,
      preference,
    });

    if (generated.length > 0) {
      await CalendarEntry.insertMany(
        generated.map((g) => ({
          userId: session.userId,
          employeeId: g.employeeId,
          date: g.date,
          type: g.type,
          weekKey: g.weekKey,
        })),
        { ordered: false }
      );
    }

    return { ok: true, inserted: generated.length };
  });
}
