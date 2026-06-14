"use client";

import { AnimatePresence } from "motion/react";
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
        "group relative flex min-h-[108px] flex-col gap-1 border border-white/[0.06] p-1.5 transition duration-200",
        weekend
          ? "bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.02)_0px,rgba(255,255,255,0.02)_6px,transparent_6px,transparent_12px)] bg-black/30 text-slate-600"
          : inMonth
            ? "bg-white/[0.04] hover:-translate-y-px hover:bg-white/[0.07] hover:shadow-lg hover:shadow-black/30 hover:ring-1 hover:ring-white/15"
            : "bg-transparent text-slate-600",
        isOver &&
          !weekend &&
          "bg-indigo-500/20 ring-1 ring-indigo-400/70 shadow-[0_0_24px_-4px_rgba(99,102,241,0.6)]"
      )}
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "text-xs",
            today
              ? "flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 font-semibold text-white shadow-[0_0_12px_-1px_rgba(139,92,246,0.9)]"
              : weekend
                ? "text-slate-600"
                : inMonth
                  ? "text-slate-300"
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
            className="rounded text-slate-500 opacity-0 transition hover:bg-indigo-500/20 hover:text-indigo-300 group-hover:opacity-100"
            aria-label="Add WFH assignment"
          >
            <IconPlus className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1 overflow-hidden">
        <AnimatePresence initial={false}>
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
        </AnimatePresence>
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
  const color = colorForId(entry.employeeId);
  return (
    <div
      className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] font-medium text-white"
      style={{
        backgroundImage: `linear-gradient(180deg, ${color}, ${color}cc)`,
        boxShadow: `0 8px 24px -6px ${color}, inset 0 1px 0 0 rgba(255,255,255,0.25)`,
      }}
    >
      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black/20 text-[8px]">
        {initials(employee?.name ?? "?")}
      </span>
      <span>{employee?.name ?? "Unknown"}</span>
    </div>
  );
}
