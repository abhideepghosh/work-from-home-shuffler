"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import type { EmployeeDTO } from "@/lib/types";

export function BulkReassignDialog({
  open,
  count,
  employees,
  pending,
  onClose,
  onSubmit,
}: {
  open: boolean;
  count: number;
  employees: EmployeeDTO[];
  pending: boolean;
  onClose: () => void;
  onSubmit: (employeeId: string) => void;
}) {
  const [employeeId, setEmployeeId] = useState("");

  return (
    <Modal open={open} onClose={onClose} title={`Reassign ${count} day(s)`}>
      <div className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-300">
            Assign all selected days to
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

        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            disabled={!employeeId || pending}
            onClick={() => employeeId && onSubmit(employeeId)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {pending ? "Reassigning…" : "Reassign"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
