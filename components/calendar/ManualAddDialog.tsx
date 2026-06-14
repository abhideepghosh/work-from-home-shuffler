"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Modal } from "@/components/ui/modal";
import type { EmployeeDTO } from "@/lib/types";

export function ManualAddDialog({
  date,
  employees,
  onClose,
  onSubmit,
  pending,
}: {
  date: Date | null;
  employees: EmployeeDTO[];
  onClose: () => void;
  onSubmit: (employeeId: string, days: number) => void;
  pending: boolean;
}) {
  const [employeeId, setEmployeeId] = useState("");
  const [days, setDays] = useState(1);

  return (
    <Modal
      open={date !== null}
      onClose={onClose}
      title={date ? `Add WFH from ${format(date, "EEE, MMM d")}` : "Add WFH"}
    >
      <div className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-300">
            Employee
          </span>
          <select
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          >
            <option value="">Select…</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-300">
            Number of working days
          </span>
          <input
            type="number"
            min={1}
            max={60}
            value={days}
            onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
            className="w-28 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <span className="mt-1 block text-xs text-slate-500">
            Weekends (Sat/Sun) are holidays and are skipped automatically.
          </span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            disabled={!employeeId || pending}
            onClick={() => employeeId && onSubmit(employeeId, days)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {pending ? "Adding…" : "Add"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
