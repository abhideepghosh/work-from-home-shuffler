import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import { NebulaBackground } from "@/components/three/NebulaBackground";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="grain relative flex min-h-screen flex-col">
      {/* Ambient cosmic backdrop behind the whole dashboard. */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 opacity-70">
          <NebulaBackground intensity={0.45} />
        </div>
        <div className="pointer-events-none absolute -left-40 -top-40 h-[40rem] w-[40rem] rounded-full bg-indigo-600/20 blur-[140px]" />
        <div className="pointer-events-none absolute -bottom-40 -right-40 h-[40rem] w-[40rem] rounded-full bg-fuchsia-600/15 blur-[140px]" />
      </div>

      <header className="glass sticky top-0 z-30 flex items-center justify-between rounded-none border-x-0 border-t-0 px-6 py-3">
        <Link
          href="/dashboard"
          className="font-display text-lg font-semibold tracking-tight"
        >
          Remote<span className="text-gradient">Flow</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-slate-400 sm:inline">
            @{session.username}
          </span>
          <LogoutButton />
        </div>
      </header>
      {children}
    </div>
  );
}
