"use client";

import { useState } from "react";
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
import type { EmployeeDTO } from "@/lib/types";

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

  return (
    <aside className="flex w-full flex-col gap-6 border-white/10 p-5 lg:w-80 lg:border-r">
      {/* Employees */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Employees
        </h2>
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
            className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={addEmployee.isPending || !name.trim()}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-3 text-white transition hover:bg-indigo-500 disabled:opacity-50"
            aria-label="Add employee"
          >
            <IconPlus className="h-4 w-4" />
          </button>
        </form>

        <ul className="mt-3 space-y-2">
          {employees.map((e) => (
            <li
              key={e.id}
              className="group flex items-center gap-3 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2"
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: colorForId(e.id) }}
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
            </li>
          ))}
          {employees.length === 0 && !employeesQuery.isLoading && (
            <li className="rounded-lg border border-dashed border-white/10 px-3 py-4 text-center text-xs text-slate-500">
              No employees yet. Add your team above.
            </li>
          )}
        </ul>
      </section>

      {/* Quota */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Weekly WFH limit
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          How many people get WFH each week?
        </p>
        <div className="mt-3 flex gap-2">
          <input
            type="number"
            min={0}
            value={quota}
            onChange={(e) => setQuotaInput(e.target.value)}
            className="w-24 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => {
              const q = Number(quota);
              if (Number.isInteger(q) && q >= 0) saveQuota.mutate(q);
            }}
            disabled={saveQuota.isPending}
            className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/5 disabled:opacity-50"
          >
            {saveQuota.isPending ? "Saving…" : "Save"}
          </button>
        </div>
      </section>

      {/* Generate */}
      <section className="mt-auto">
        <button
          onClick={() => {
            setGenMsg(null);
            setGenOpen(true);
          }}
          disabled={generate.isPending || employees.length === 0}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 px-4 py-3 font-medium text-white shadow-lg shadow-indigo-600/30 transition hover:opacity-90 disabled:opacity-50"
        >
          {generate.isPending ? (
            <IconLoader2 className="h-5 w-5 animate-spin" />
          ) : (
            <IconWand className="h-5 w-5" />
          )}
          Generate schedule
        </button>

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
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmReset(true)}
            disabled={resetCalendar.isPending}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 px-4 py-2.5 text-sm font-medium text-rose-400 transition hover:bg-rose-500/10 disabled:opacity-50"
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
