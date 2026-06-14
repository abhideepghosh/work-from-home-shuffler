import type { AnyBulkWriteOperation } from "mongoose";
import { dbConnect } from "@/lib/db";
import { ApiError, handle, requireSession } from "@/lib/api";
import { CalendarEntry } from "@/models/CalendarEntry";
import { Employee } from "@/models/Employee";

/**
 * Bulk operations on selected calendar days.
 *  - { action: "delete", ids }                 → remove all selected days.
 *  - { action: "reassign", ids, employeeId }   → move all selected days to one
 *    employee. Days that the target already occupies (pre-existing or from
 *    another selected day on the same date) are removed instead, so the target
 *    ends up with each date exactly once (no unique-index clashes).
 */
export async function POST(req: Request) {
  return handle(async () => {
    const session = await requireSession();
    const body = (await req.json()) ?? {};
    const { action } = body;
    const ids: string[] = Array.isArray(body.ids) ? body.ids : [];
    if (ids.length === 0) throw new ApiError(400, "No items selected");

    await dbConnect();

    if (action === "delete") {
      const res = await CalendarEntry.deleteMany({
        userId: session.userId,
        _id: { $in: ids },
      });
      return { ok: true, deleted: res.deletedCount ?? 0 };
    }

    if (action === "reassign") {
      const { employeeId } = body;
      if (!employeeId) throw new ApiError(400, "employeeId is required");

      const employee = await Employee.findOne({
        _id: employeeId,
        userId: session.userId,
      });
      if (!employee) throw new ApiError(404, "Employee not found");

      const entries = await CalendarEntry.find({
        userId: session.userId,
        _id: { $in: ids },
      });

      // Dates the target will occupy: start with its existing entries on those
      // dates, then fill in as we reassign.
      const dates = entries.map((e) => e.date);
      const existing = await CalendarEntry.find({
        userId: session.userId,
        employeeId,
        date: { $in: dates },
      });
      const occupied = new Set(existing.map((e) => e.date.toISOString()));

      const toDelete: unknown[] = [];
      const ops: AnyBulkWriteOperation[] = [];
      for (const e of entries) {
        if (e.employeeId.toString() === employeeId) continue; // already target
        const key = e.date.toISOString();
        if (occupied.has(key)) {
          toDelete.push(e._id); // target already has this day → drop the dup
          continue;
        }
        occupied.add(key);
        ops.push({
          updateOne: {
            filter: { _id: e._id },
            update: { $set: { employeeId, type: "Manual_Override" } },
          },
        });
      }

      if (ops.length) await CalendarEntry.bulkWrite(ops);
      if (toDelete.length)
        await CalendarEntry.deleteMany({
          userId: session.userId,
          _id: { $in: toDelete },
        });

      return {
        ok: true,
        reassigned: ops.length,
        removedDuplicates: toDelete.length,
      };
    }

    throw new ApiError(400, "Unknown action");
  });
}
