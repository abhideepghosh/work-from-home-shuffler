import { dbConnect } from "@/lib/db";
import { ApiError, handle, requireSession } from "@/lib/api";
import { User } from "@/models/User";

export async function GET() {
  return handle(async () => {
    const session = await requireSession();
    await dbConnect();
    const user = await User.findById(session.userId).select(
      "firstName lastName username wfhQuotaPerWeek"
    );
    if (!user) throw new ApiError(404, "User not found");
    return {
      id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      wfhQuotaPerWeek: user.wfhQuotaPerWeek,
    };
  });
}
