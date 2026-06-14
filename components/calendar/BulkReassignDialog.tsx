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
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Assign all selected days to
          </span>
          <select
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            className="input-glass w-full rounded-lg px-3 py-2 text-sm"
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
            className="rounded-lg border border-black/10 px-4 py-2 text-sm text-slate-700 transition hover:bg-white/60"
          >
            Cancel
          </button>
          <button
            disabled={!employeeId || pending}
            onClick={() => employeeId && onSubmit(employeeId)}
            className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-500 disabled:opacity-50"
          >
            {pending ? "Reassigning…" : "Reassign"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
