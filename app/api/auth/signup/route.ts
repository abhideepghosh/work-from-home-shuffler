import { dbConnect } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { ApiError, handle } from "@/lib/api";
import { User } from "@/models/User";

export async function POST(req: Request) {
  return handle(async () => {
    const body = await req.json();
    const { firstName, lastName, username, password, confirmPassword } = body ?? {};

    if (!firstName || !lastName || !username || !password) {
      throw new ApiError(400, "All fields are required");
    }
    if (password.length < 6) {
      throw new ApiError(400, "Password must be at least 6 characters");
    }
    if (password !== confirmPassword) {
      throw new ApiError(400, "Passwords do not match");
    }

    await dbConnect();

    const existing = await User.findOne({ username: username.toLowerCase() });
    if (existing) throw new ApiError(409, "Username is already taken");

    const passwordHash = await hashPassword(password);
    await User.create({
      firstName,
      lastName,
      username: username.toLowerCase(),
      passwordHash,
    });

    return { ok: true };
  });
}
