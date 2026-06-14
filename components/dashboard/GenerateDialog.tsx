"use client";

import { useEffect, useMemo, useState } from "react";
import {
  IconInfoCircle,
  IconLoader2,
  IconWand,
  IconX,
} from "@tabler/icons-react";
import { Modal } from "@/components/ui/modal";
import { colorForId, initials } from "@/lib/utils";
import type { EmployeeDTO } from "@/lib/types";

export function GenerateDialog({
  open,
  employees,
  quota,
  pending,
  onClose,
  onGenerate,
}: {
  open: boolean;
  employees: EmployeeDTO[];
  quota: number;
  pending: boolean;
  onClose: () => void;
  /** Ordered week-buckets of employee ids (empty buckets are auto-filled). */
  onGenerate: (preference: string[][]) => void;
}) {
  // A full rotation: enough weeks for everyone to appear once at `quota`/week.
  const weekCount = quota > 0 ? Math.ceil(employees.length / quota) : 0;

  const [buckets, setBuckets] = useState<string[][]>([]);

  // (Re)initialise empty buckets whenever the dialog opens or its shape changes.
  useEffect(() => {
    if (open) {
      setBuckets(Array.from({ length: weekCount }, () => []));
    }
  }, [open, weekCount]);

  const employeeMap = useMemo(
    () => new Map(employees.map((e) => [e.id, e])),
    [employees]
  );

  const assigned = useMemo(() => new Set(buckets.flat()), [buckets]);
  const pool = employees.filter((e) => !assigned.has(e.id));

  const addToBucket = (week: number, id: string) => {
    if (!id) return;
    setBuckets((prev) =>
      prev.map((b, i) =>
        i === week && b.length < quota && !assigned.has(id) ? [...b, id] : b
      )
    );
  };

  const removeFromBucket = (week: number, id: string) => {
    setBuckets((prev) =>
      prev.map((b, i) => (i === week ? b.filter((x) => x !== id) : b))
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="Generate schedule" size="lg">
      <div className="space-y-4">
        <div className="flex items-start gap-2 rounded-lg border border-teal-500/20 bg-teal-500/10 p-3 text-xs text-teal-800">
          <IconInfoCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Set who works from home each week of the rotation — Week 1’s people
            get the first week, Week 2’s the next, and so on, repeating for the
            next 6 months. <strong>Anything left blank is filled automatically</strong>{" "}
            — fairly, with equal slots for everyone.
          </p>
        </div>

        {weekCount === 0 ? (
          <p className="rounded-lg border border-dashed border-black/10 px-3 py-6 text-center text-sm text-slate-600">
            Add employees and set a weekly WFH limit first.
          </p>
        ) : (
          <div className="space-y-3">
            {buckets.map((bucket, week) => {
              const full = bucket.length >= quota;
              return (
                <div
                  key={week}
                  className="rounded-xl border border-black/10 bg-white/60 p-3 transition hover:bg-white/70"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-display text-sm font-semibold text-gradient">
                      Week {week + 1}
                    </span>
                    <span className="text-xs text-slate-500">
                      {bucket.length}/{quota}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {bucket.map((id) => (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-white"
                        style={{
                          backgroundColor: colorForId(id),
                          backgroundImage:
                            "linear-gradient(180deg, rgba(255,255,255,0.18), rgba(0,0,0,0.14))",
                          boxShadow: `0 2px 10px -3px ${colorForId(id)}`,
                        }}
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black/20 text-[8px]">
                          {initials(employeeMap.get(id)?.name ?? "?")}
                        </span>
                        {employeeMap.get(id)?.name ?? "Unknown"}
                        <button
                          onClick={() => removeFromBucket(week, id)}
                          className="ml-0.5 rounded hover:bg-black/20"
                          aria-label="Remove"
                        >
                          <IconX className="h-3 w-3" />
                        </button>
                      </span>
                    ))}

                    {full ? (
                      <span className="text-xs text-slate-500">Full</span>
                    ) : (
                      <select
                        value=""
                        onChange={(e) => addToBucket(week, e.target.value)}
                        className="input-glass rounded-md px-2 py-1 text-xs"
                      >
                        <option value="">+ Add…</option>
                        {pool.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              );
            })}

            <p className="text-xs text-slate-500">
              {pool.length === 0
                ? "Everyone is assigned to a week."
                : `${pool.length} unassigned — they’ll be auto-filled fairly.`}
            </p>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={onClose}
            className="rounded-lg border border-black/10 px-4 py-2 text-sm text-slate-700 transition hover:bg-white/60"
          >
            Cancel
          </button>
          <button
            onClick={() => onGenerate(buckets)}
            disabled={pending}
            className="btn-gradient inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50"
          >
            {pending ? (
              <IconLoader2 className="h-4 w-4 animate-spin" />
            ) : (
              <IconWand className="h-4 w-4" />
            )}
            Generate
          </button>
        </div>
      </div>
    </Modal>
  );
}
