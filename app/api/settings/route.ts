import { dbConnect } from "@/lib/db";
import { ApiError, handle, requireSession } from "@/lib/api";
import { User } from "@/models/User";

export async function GET() {
  return handle(async () => {
    const session = await requireSession();
    await dbConnect();
    const user = await User.findById(session.userId).select("wfhQuotaPerWeek");
    if (!user) throw new ApiError(404, "User not found");
    return { wfhQuotaPerWeek: user.wfhQuotaPerWeek };
  });
}

export async function PUT(req: Request) {
  return handle(async () => {
    const session = await requireSession();
    const { wfhQuotaPerWeek } = (await req.json()) ?? {};
    const quota = Number(wfhQuotaPerWeek);
    if (!Number.isInteger(quota) || quota < 0) {
      throw new ApiError(400, "Quota must be a non-negative integer");
    }
    await dbConnect();
    await User.updateOne(
      { _id: session.userId },
      { $set: { wfhQuotaPerWeek: quota } }
    );
    return { wfhQuotaPerWeek: quota };
  });
}
