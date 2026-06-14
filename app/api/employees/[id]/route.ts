import { dbConnect } from "@/lib/db";
import { ApiError, handle, requireSession } from "@/lib/api";
import { Employee } from "@/models/Employee";
import { CalendarEntry } from "@/models/CalendarEntry";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return handle(async () => {
    const session = await requireSession();
    const { id } = await params;
    await dbConnect();

    const deleted = await Employee.findOneAndDelete({
      _id: id,
      userId: session.userId,
    });
    if (!deleted) throw new ApiError(404, "Employee not found");

    // Remove all of this employee's calendar assignments too.
    await CalendarEntry.deleteMany({ userId: session.userId, employeeId: id });

    return { ok: true };
  });
}
