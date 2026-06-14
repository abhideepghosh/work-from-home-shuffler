"use client";

import { format } from "date-fns";
import { IconTrash } from "@tabler/icons-react";
import { Modal } from "@/components/ui/modal";
import type { CalendarEntryDTO, EmployeeDTO } from "@/lib/types";

export function ChipMenu({
  entry,
  employees,
  onClose,
  onReassign,
  onRemove,
  pending,
}: {
  entry: CalendarEntryDTO | null;
  employees: EmployeeDTO[];
  onClose: () => void;
  onReassign: (employeeId: string) => void;
  onRemove: () => void;
  pending: boolean;
}) {
  return (
    <Modal
      open={entry !== null}
      onClose={onClose}
      title={
        entry ? `WFH on ${format(new Date(entry.date), "EEE, MMM d")}` : "WFH"
      }
    >
      {entry && (
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-300">
              Reassign to
            </span>
            <select
              value={entry.employeeId}
              onChange={(e) => onReassign(e.target.value)}
              disabled={pending}
              className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </label>

          <button
            onClick={onRemove}
            disabled={pending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-rose-500/30 px-4 py-2 text-sm font-medium text-rose-400 transition hover:bg-rose-500/10 disabled:opacity-50"
          >
            <IconTrash className="h-4 w-4" />
            Remove this day
          </button>
        </div>
      )}
    </Modal>
  );
}
