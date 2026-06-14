"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconLogout } from "@tabler/icons-react";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={logout}
      disabled={loading}
      className="inline-flex items-center gap-2 rounded-lg border border-black/10 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-white/70 hover:text-slate-900 disabled:opacity-60"
    >
      <IconLogout className="h-4 w-4" />
      Log out
    </button>
  );
}
