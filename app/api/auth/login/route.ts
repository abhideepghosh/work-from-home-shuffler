import { dbConnect } from "@/lib/db";
import { signSession, setSessionCookie, verifyPassword } from "@/lib/auth";
import { ApiError, handle } from "@/lib/api";
import { User } from "@/models/User";

export async function POST(req: Request) {
  return handle(async () => {
    const { username, password } = (await req.json()) ?? {};
    if (!username || !password) {
      throw new ApiError(400, "Username and password are required");
    }

    await dbConnect();

    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new ApiError(401, "Invalid username or password");
    }

    const token = await signSession({
      userId: user._id.toString(),
      username: user.username,
    });
    await setSessionCookie(token);

    return { ok: true };
  });
}
