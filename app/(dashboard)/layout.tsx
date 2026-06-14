import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import { AuroraBackground } from "@/components/ui/aurora-background";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="grain relative flex min-h-screen flex-col">
      {/* Bright, warm ambient washes behind the whole dashboard. */}
      <div className="fixed inset-0 -z-10">
        <AuroraBackground />
      </div>

      <header className="glass sticky top-0 z-30 flex items-center justify-between rounded-none border-x-0 border-t-0 px-6 py-3">
        <Link
          href="/dashboard"
          className="font-display text-lg font-semibold tracking-tight"
        >
          Remote<span className="text-gradient">Flow</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-slate-600 sm:inline">
            @{session.username}
          </span>
          <LogoutButton />
        </div>
      </header>
      {children}
    </div>
  );
}
