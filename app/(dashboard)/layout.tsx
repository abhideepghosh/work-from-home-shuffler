import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { LogoutButton } from "@/components/dashboard/LogoutButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-background/80 px-6 py-3 backdrop-blur-xl">
        <Link href="/dashboard" className="text-lg font-semibold tracking-tight">
          Remote<span className="text-indigo-400">Flow</span>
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
