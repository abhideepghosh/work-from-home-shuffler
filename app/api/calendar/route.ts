import { dbConnect } from "@/lib/db";
import { ApiError, handle, requireSession } from "@/lib/api";
import { CalendarEntry } from "@/models/CalendarEntry";
import { Employee } from "@/models/Employee";
import { nextWorkdays, toUtcMidnight, weekKeyOf } from "@/lib/dates";
import type { CalendarEntryDTO } from "@/lib/types";

function toDTO(e: {
  _id: { toString(): string };
  employeeId: { toString(): string };
  date: Date;
  type: CalendarEntryDTO["type"];
  weekKey: string;
}): CalendarEntryDTO {
  return {
    id: e._id.toString(),
    employeeId: e.employeeId.toString(),
    date: e.date.toISOString(),
    type: e.type,
    weekKey: e.weekKey,
  };
}

export async function GET(req: Request) {
  return handle<CalendarEntryDTO[]>(async () => {
    const session = await requireSession();
    const { searchParams } = new URL(req.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    if (!from || !to) throw new ApiError(400, "from and to are required");

    await dbConnect();
    const entries = await CalendarEntry.find({
      userId: session.userId,
      date: { $gte: new Date(from), $lt: new Date(to) },
    }).sort({ date: 1 });

    return entries.map(toDTO);
  });
}

/** Clear the entire calendar (all generated + manual entries) for the user. */
export async function DELETE() {
  return handle(async () => {
    const session = await requireSession();
    await dbConnect();
    const res = await CalendarEntry.deleteMany({ userId: session.userId });
    return { ok: true, deleted: res.deletedCount ?? 0 };
  });
}

/**
 * Manually assign an employee to `days` *working* days starting from `startDate`.
 * Weekends (Sat/Sun) are holidays and are skipped, so the count always lands on
 * Mon–Fri.
 */
export async function POST(req: Request) {
  return handle<CalendarEntryDTO[]>(async () => {
    const session = await requireSession();
    const { employeeId, startDate, days } = (await req.json()) ?? {};
    const count = Number(days);
    if (!employeeId || !startDate || !Number.isInteger(count) || count < 1) {
      throw new ApiError(400, "employeeId, startDate and days are required");
    }

    await dbConnect();
    const employee = await Employee.findOne({
      _id: employeeId,
      userId: session.userId,
    });
    if (!employee) throw new ApiError(404, "Employee not found");

    const start = toUtcMidnight(new Date(startDate));
    const dates = nextWorkdays(start, count);

    // Upsert each day as a Manual_Override (overrides any generated entry).
    await CalendarEntry.bulkWrite(
      dates.map((date) => ({
        updateOne: {
          filter: { userId: session.userId, employeeId, date },
          update: {
            $set: { type: "Manual_Override", weekKey: weekKeyOf(date) },
            $setOnInsert: { userId: session.userId, employeeId, date },
          },
          upsert: true,
        },
      }))
    );

    const created = await CalendarEntry.find({
      userId: session.userId,
      employeeId,
      date: { $in: dates },
    });
    return created.map(toDTO);
  });
}
