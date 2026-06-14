import { dbConnect } from "@/lib/db";
import { ApiError, handle, requireSession } from "@/lib/api";
import { CalendarEntry } from "@/models/CalendarEntry";
import { Employee } from "@/models/Employee";
import { toUtcMidnight, weekKeyOf } from "@/lib/dates";

/**
 * Update a single day's WFH slot. Supports two manual edits:
 *  - `employeeId`: reassign the day to a different employee.
 *  - `date`: move the assignment to a different day (drag-and-drop).
 * Either or both may be provided. The entry becomes a Manual_Override so the
 * change survives regeneration.
 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return handle(async () => {
    const session = await requireSession();
    const { id } = await params;
    const { employeeId, date } = (await req.json()) ?? {};
    if (!employeeId && !date) {
      throw new ApiError(400, "Provide employeeId and/or date");
    }

    await dbConnect();

    const entry = await CalendarEntry.findOne({
      _id: id,
      userId: session.userId,
    });
    if (!entry) throw new ApiError(404, "Assignment not found");

    if (employeeId) {
      const employee = await Employee.findOne({
        _id: employeeId,
        userId: session.userId,
      });
      if (!employee) throw new ApiError(404, "Employee not found");
      entry.employeeId = employeeId;
    }

    if (date) {
      const newDate = toUtcMidnight(new Date(date));
      entry.date = newDate;
      entry.weekKey = weekKeyOf(newDate);
    }

    // Prevent double-booking the (target) employee on the (target) day.
    const clash = await CalendarEntry.findOne({
      userId: session.userId,
      employeeId: entry.employeeId,
      date: entry.date,
      _id: { $ne: entry._id },
    });
    if (clash) throw new ApiError(409, "That employee already has this day");

    entry.type = "Manual_Override"; // a manual edit survives regeneration
    await entry.save();

    return {
      id: entry._id.toString(),
      employeeId: entry.employeeId.toString(),
      date: entry.date.toISOString(),
      type: entry.type,
      weekKey: entry.weekKey,
    };
  });
}

/** Remove a single day's WFH assignment. */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return handle(async () => {
    const session = await requireSession();
    const { id } = await params;
    await dbConnect();
    const deleted = await CalendarEntry.findOneAndDelete({
      _id: id,
      userId: session.userId,
    });
    if (!deleted) throw new ApiError(404, "Assignment not found");
    return { ok: true };
  });
}
