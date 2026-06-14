import { dbConnect } from "@/lib/db";
import { ApiError, handle, requireSession } from "@/lib/api";
import { Employee } from "@/models/Employee";
import type { EmployeeDTO } from "@/lib/types";

export async function GET() {
  return handle<EmployeeDTO[]>(async () => {
    const session = await requireSession();
    await dbConnect();
    const employees = await Employee.find({ userId: session.userId }).sort({
      addedDate: 1,
    });
    return employees.map((e) => ({
      id: e._id.toString(),
      name: e.name,
      addedDate: e.addedDate.toISOString(),
    }));
  });
}

export async function POST(req: Request) {
  return handle<EmployeeDTO>(async () => {
    const session = await requireSession();
    const { name } = (await req.json()) ?? {};
    if (!name || !name.trim()) throw new ApiError(400, "Name is required");

    await dbConnect();
    const employee = await Employee.create({
      userId: session.userId,
      name: name.trim(),
    });
    return {
      id: employee._id.toString(),
      name: employee.name,
      addedDate: employee.addedDate.toISOString(),
    };
  });
}
