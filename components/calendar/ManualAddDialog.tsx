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
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Employee
          </span>
          <select
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            className="w-full input-glass rounded-lg px-3 py-2 text-sm"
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
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Number of working days
          </span>
          <input
            type="number"
            min={1}
            max={60}
            value={days}
            onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
            className="w-28 input-glass rounded-lg px-3 py-2 text-sm"
          />
          <span className="mt-1 block text-xs text-slate-500">
            Weekends (Sat/Sun) are holidays and are skipped automatically.
          </span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-black/10 px-4 py-2 text-sm text-slate-700 transition hover:bg-white/60"
          >
            Cancel
          </button>
          <button
            disabled={!employeeId || pending}
            onClick={() => employeeId && onSubmit(employeeId, days)}
            className="btn-gradient rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50"
          >
            {pending ? "Adding…" : "Add"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
