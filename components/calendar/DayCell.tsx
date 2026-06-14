"use client";

import { useDroppable } from "@dnd-kit/core";
import { isSameMonth, isToday } from "date-fns";
import { IconPlus } from "@tabler/icons-react";
import { cn, initials, colorForId } from "@/lib/utils";
import { dayKey } from "@/lib/dates";
import { AssignmentChip } from "@/components/calendar/AssignmentChip";
import type { CalendarEntryDTO, EmployeeDTO } from "@/lib/types";

export function DayCell({
  date,
  month,
  entries,
  employeeMap,
  selectedIds,
  onToggleSelect,
  onOpen,
  onAdd,
}: {
  date: Date;
  month: Date;
  entries: CalendarEntryDTO[];
  employeeMap: Map<string, EmployeeDTO>;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onOpen: (entry: CalendarEntryDTO) => void;
  onAdd: (date: Date) => void;
}) {
  const key = dayKey(date);
  const inMonth = isSameMonth(date, month);
  const today = isToday(date);
  const weekend = date.getDay() === 0 || date.getDay() === 6;

  const { setNodeRef, isOver } = useDroppable({
    id: `day:${key}`,
    data: { date: key },
    disabled: weekend, // weekends are holidays — not a drop target
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "group relative flex min-h-[104px] flex-col gap-1 border border-white/5 p-1.5 transition",
        weekend
          ? "bg-black/40 text-slate-700"
          : inMonth
            ? "bg-white/[0.015]"
            : "bg-transparent text-slate-600",
        isOver && !weekend && "bg-indigo-500/15 ring-1 ring-indigo-400/50"
      )}
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "text-xs",
            today
              ? "flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500 font-semibold text-white"
              : weekend
                ? "text-slate-600"
                : inMonth
                  ? "text-slate-400"
                  : "text-slate-600"
          )}
        >
          {date.getDate()}
        </span>
        {weekend ? (
          <span className="text-[9px] uppercase tracking-wide text-slate-600">
            Holiday
          </span>
        ) : (
          <button
            onClick={() => onAdd(date)}
            className="text-slate-500 opacity-0 transition hover:text-indigo-400 group-hover:opacity-100"
            aria-label="Add WFH assignment"
          >
            <IconPlus className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1 overflow-hidden">
        {entries.map((entry) => (
          <AssignmentChip
            key={entry.id}
            entry={entry}
            employee={employeeMap.get(entry.employeeId)}
            selected={selectedIds.has(entry.id)}
            onToggleSelect={() => onToggleSelect(entry.id)}
            onOpen={() => onOpen(entry)}
          />
        ))}
      </div>
    </div>
  );
}

/** Compact preview used inside the drag overlay. */
export function ChipPreview({
  entry,
  employee,
}: {
  entry: CalendarEntryDTO;
  employee?: EmployeeDTO;
}) {
  return (
    <div
      className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] font-medium text-white shadow-xl"
      style={{ backgroundColor: colorForId(entry.employeeId) }}
    >
      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black/20 text-[8px]">
        {initials(employee?.name ?? "?")}
      </span>
      <span>{employee?.name ?? "Unknown"}</span>
    </div>
  );
}
