"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  IconPlus,
  IconTrash,
  IconWand,
  IconLoader2,
  IconRefresh,
} from "@tabler/icons-react";
import { apiFetch, queryKeys } from "@/lib/api-client";
import { colorForId, initials } from "@/lib/utils";
import { GenerateDialog } from "@/components/dashboard/GenerateDialog";
import {
  AnimatedNumber,
  Magnetic,
  Reveal,
} from "@/components/ui/motion-primitives";
import type { EmployeeDTO } from "@/lib/types";

/** Small section heading with a gradient accent bar. */
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-3.5 w-1 rounded-full bg-gradient-to-b from-indigo-400 to-fuchsia-400" />
      <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-slate-300">
        {children}
      </h2>
    </div>
  );
}

export function Sidebar() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [quotaInput, setQuotaInput] = useState<string>("");
  const [genMsg, setGenMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [genOpen, setGenOpen] = useState(false);

  const employeesQuery = useQuery({
    queryKey: queryKeys.employees,
    queryFn: () => apiFetch<EmployeeDTO[]>("/api/employees"),
  });

  const settingsQuery = useQuery({
    queryKey: queryKeys.settings,
    queryFn: () => apiFetch<{ wfhQuotaPerWeek: number }>("/api/settings"),
  });

  const quota =
    quotaInput !== ""
      ? quotaInput
      : String(settingsQuery.data?.wfhQuotaPerWeek ?? "");

  const addEmployee = useMutation({
    mutationFn: (n: string) =>
      apiFetch<EmployeeDTO>("/api/employees", {
        method: "POST",
        body: JSON.stringify({ name: n }),
      }),
    onSuccess: () => {
      setName("");
      qc.invalidateQueries({ queryKey: queryKeys.employees });
    },
  });

  const deleteEmployee = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/employees/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.employees });
      qc.invalidateQueries({ queryKey: ["calendar"] });
    },
  });

  const saveQuota = useMutation({
    mutationFn: (q: number) =>
      apiFetch<{ wfhQuotaPerWeek: number }>("/api/settings", {
        method: "PUT",
        body: JSON.stringify({ wfhQuotaPerWeek: q }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.settings }),
  });

  const generate = useMutation({
    mutationFn: (preference: string[][]) =>
      apiFetch<{ inserted: number }>("/api/generate", {
        method: "POST",
        body: JSON.stringify({ preference }),
      }),
    onSuccess: (res) => {
      setGenMsg(`Scheduled ${res.inserted} days across the next 6 months.`);
      qc.invalidateQueries({ queryKey: ["calendar"] });
      if (res.inserted > 0) window.dispatchEvent(new Event("wfh:celebrate"));
    },
    onError: (err) =>
      setGenMsg(err instanceof Error ? err.message : "Generation failed"),
  });

  const resetCalendar = useMutation({
    mutationFn: () =>
      apiFetch<{ deleted: number }>("/api/calendar", { method: "DELETE" }),
    onSuccess: (res) => {
      setGenMsg(`Cleared ${res.deleted} days from the calendar.`);
      qc.invalidateQueries({ queryKey: ["calendar"] });
    },
    onError: (err) =>
      setGenMsg(err instanceof Error ? err.message : "Reset failed"),
  });

  const employees = employeesQuery.data ?? [];
  const quotaNum = settingsQuery.data?.wfhQuotaPerWeek ?? 0;

  return (
    <aside className="glass relative z-10 flex w-full flex-col gap-6 rounded-none border-y-0 border-l-0 p-5 lg:w-80">
      {/* Stats */}
      <Reveal>
        <div className="grid grid-cols-2 gap-3">
          <div className="glass rounded-xl p-3 text-center">
            <div className="font-display text-2xl font-bold">
              <span className="text-gradient">
                <AnimatedNumber value={employees.length} />
              </span>
            </div>
            <p className="mt-0.5 text-[11px] uppercase tracking-wide text-slate-500">
              Employees
            </p>
          </div>
          <div className="glass rounded-xl p-3 text-center">
            <div className="font-display text-2xl font-bold">
              <span className="text-gradient">
                <AnimatedNumber value={quotaNum} />
              </span>
            </div>
            <p className="mt-0.5 text-[11px] uppercase tracking-wide text-slate-500">
              Per week
            </p>
          </div>
        </div>
      </Reveal>

      {/* Employees */}
      <Reveal delay={0.06}>
        <section>
          <SectionTitle>Employees</SectionTitle>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) addEmployee.mutate(name.trim());
            }}
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Add employee name"
              className="input-glass min-w-0 flex-1 rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={addEmployee.isPending || !name.trim()}
              className="btn-gradient inline-flex items-center justify-center rounded-lg px-3 text-white transition disabled:opacity-50"
              aria-label="Add employee"
            >
              <IconPlus className="h-4 w-4" />
            </button>
          </form>

          <ul className="mt-3 space-y-2">
            <AnimatePresence initial={false}>
              {employees.map((e) => (
                <motion.li
                  key={e.id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12, height: 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 transition hover:-translate-y-0.5 hover:bg-white/[0.07] hover:ring-1 hover:ring-white/15"
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white transition group-hover:scale-110"
                    style={{
                      backgroundColor: colorForId(e.id),
                      boxShadow: `0 0 14px -2px ${colorForId(e.id)}`,
                    }}
                  >
                    {initials(e.name)}
                  </span>
                  <span className="flex-1 truncate text-sm">{e.name}</span>
                  <button
                    onClick={() => deleteEmployee.mutate(e.id)}
                    className="text-slate-500 opacity-0 transition hover:text-rose-400 group-hover:opacity-100"
                    aria-label={`Remove ${e.name}`}
                  >
                    <IconTrash className="h-4 w-4" />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
            {employees.length === 0 && !employeesQuery.isLoading && (
              <li className="rounded-xl border border-dashed border-white/10 px-3 py-4 text-center text-xs text-slate-500">
                No employees yet. Add your team above.
              </li>
            )}
          </ul>
        </section>
      </Reveal>

      {/* Quota */}
      <Reveal delay={0.12}>
        <section>
          <SectionTitle>Weekly WFH limit</SectionTitle>
          <p className="mt-1 text-xs text-slate-500">
            How many people get WFH each week?
          </p>
          <div className="mt-3 flex gap-2">
            <input
              type="number"
              min={0}
              value={quota}
              onChange={(e) => setQuotaInput(e.target.value)}
              className="input-glass w-24 rounded-lg px-3 py-2 text-sm"
            />
            <button
              onClick={() => {
                const q = Number(quota);
                if (Number.isInteger(q) && q >= 0) saveQuota.mutate(q);
              }}
              disabled={saveQuota.isPending}
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
            >
              {saveQuota.isPending ? "Saving…" : "Save"}
            </button>
          </div>
        </section>
      </Reveal>

      {/* Generate */}
      <section className="mt-auto">
        <Magnetic strength={0.25} className="block w-full">
          <button
            onClick={() => {
              setGenMsg(null);
              setGenOpen(true);
            }}
            disabled={generate.isPending || employees.length === 0}
            className="btn-gradient relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-3 font-medium text-white transition disabled:opacity-50"
          >
            {!generate.isPending && employees.length > 0 && (
              <span className="shimmer" />
            )}
            {generate.isPending ? (
              <IconLoader2 className="h-5 w-5 animate-spin" />
            ) : (
              <IconWand className="h-5 w-5" />
            )}
            Generate schedule
          </button>
        </Magnetic>

        {/* Reset / clear the whole calendar */}
        {confirmReset ? (
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => {
                setGenMsg(null);
                resetCalendar.mutate();
                setConfirmReset(false);
              }}
              disabled={resetCalendar.isPending}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-rose-500 disabled:opacity-50"
            >
              Clear everything
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/10"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmReset(true)}
            disabled={resetCalendar.isPending}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/5 px-4 py-2.5 text-sm font-medium text-rose-400 transition hover:bg-rose-500/10 disabled:opacity-50"
          >
            {resetCalendar.isPending ? (
              <IconLoader2 className="h-4 w-4 animate-spin" />
            ) : (
              <IconRefresh className="h-4 w-4" />
            )}
            Reset calendar
          </button>
        )}

        {genMsg && (
          <p className="mt-2 text-center text-xs text-slate-400">{genMsg}</p>
        )}
      </section>

      <GenerateDialog
        open={genOpen}
        employees={employees}
        quota={settingsQuery.data?.wfhQuotaPerWeek ?? 0}
        pending={generate.isPending}
        onClose={() => setGenOpen(false)}
        onGenerate={(preference) => {
          setGenMsg(null);
          generate.mutate(preference, { onSuccess: () => setGenOpen(false) });
        }}
      />
    </aside>
  );
}
