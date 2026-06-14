"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { apiFetch, queryKeys } from "@/lib/api-client";
import { dayKey, isUtcWeekend, localDayToUtcIso } from "@/lib/dates";
import { DayCell, ChipPreview } from "@/components/calendar/DayCell";
import { ManualAddDialog } from "@/components/calendar/ManualAddDialog";
import { ChipMenu } from "@/components/calendar/ChipMenu";
import { SelectionToolbar } from "@/components/calendar/SelectionToolbar";
import { BulkReassignDialog } from "@/components/calendar/BulkReassignDialog";
import type { CalendarEntryDTO, EmployeeDTO } from "@/lib/types";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function CalendarView() {
  const qc = useQueryClient();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [activeEntry, setActiveEntry] = useState<CalendarEntryDTO | null>(null);
  const [addDate, setAddDate] = useState<Date | null>(null);
  const [menuEntry, setMenuEntry] = useState<CalendarEntryDTO | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const monthKey = format(month, "yyyy-MM");
  const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
  const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
  const days = useMemo(
    () => eachDayOfInterval({ start: gridStart, end: gridEnd }),
    [gridStart, gridEnd]
  );
  const calendarKey = queryKeys.calendar(monthKey);

  // Selection is scoped to the visible month — clear it when navigating away.
  useEffect(() => {
    setSelectedIds(new Set());
  }, [monthKey]);

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const clearSelection = () => setSelectedIds(new Set());

  const employeesQuery = useQuery({
    queryKey: queryKeys.employees,
    queryFn: () => apiFetch<EmployeeDTO[]>("/api/employees"),
  });
  const employees = employeesQuery.data ?? [];
  const employeeMap = useMemo(
    () => new Map(employees.map((e) => [e.id, e])),
    [employees]
  );

  const calendarQuery = useQuery({
    queryKey: calendarKey,
    queryFn: () =>
      apiFetch<CalendarEntryDTO[]>(
        `/api/calendar?from=${localDayToUtcIso(gridStart)}&to=${localDayToUtcIso(
          addDays(gridEnd, 1)
        )}`
      ),
  });

  const entriesByDay = useMemo(() => {
    const map = new Map<string, CalendarEntryDTO[]>();
    for (const e of calendarQuery.data ?? []) {
      const k = dayKey(new Date(e.date));
      const arr = map.get(k);
      if (arr) arr.push(e);
      else map.set(k, [e]);
    }
    return map;
  }, [calendarQuery.data]);

  // --- Mutations (optimistic on the visible month) ---
  const patchCache = (fn: (old: CalendarEntryDTO[]) => CalendarEntryDTO[]) =>
    qc.setQueryData<CalendarEntryDTO[]>(calendarKey, (old) =>
      old ? fn(old) : old
    );

  const editEntry = useMutation({
    mutationFn: (vars: { id: string; employeeId?: string; date?: string }) =>
      apiFetch(`/api/calendar/${vars.id}`, {
        method: "PATCH",
        body: JSON.stringify({ employeeId: vars.employeeId, date: vars.date }),
      }),
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: calendarKey });
      const prev = qc.getQueryData<CalendarEntryDTO[]>(calendarKey);
      patchCache((old) =>
        old.map((e) =>
          e.id === vars.id
            ? {
                ...e,
                ...(vars.employeeId ? { employeeId: vars.employeeId } : {}),
                ...(vars.date ? { date: vars.date } : {}),
                type: "Manual_Override",
              }
            : e
        )
      );
      return { prev };
    },
    onError: (_e, _v, ctx) =>
      ctx?.prev && qc.setQueryData(calendarKey, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["calendar"] }),
  });

  const removeEntry = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/calendar/${id}`, { method: "DELETE" }),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: calendarKey });
      const prev = qc.getQueryData<CalendarEntryDTO[]>(calendarKey);
      patchCache((old) => old.filter((e) => e.id !== id));
      return { prev };
    },
    onError: (_e, _v, ctx) =>
      ctx?.prev && qc.setQueryData(calendarKey, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["calendar"] }),
  });

  const addManual = useMutation({
    mutationFn: (vars: { employeeId: string; startDate: string; days: number }) =>
      apiFetch("/api/calendar", {
        method: "POST",
        body: JSON.stringify(vars),
      }),
    onSettled: () => qc.invalidateQueries({ queryKey: ["calendar"] }),
  });

  const bulkDelete = useMutation({
    mutationFn: (ids: string[]) =>
      apiFetch("/api/calendar/batch", {
        method: "POST",
        body: JSON.stringify({ action: "delete", ids }),
      }),
    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: calendarKey });
      const prev = qc.getQueryData<CalendarEntryDTO[]>(calendarKey);
      const idSet = new Set(ids);
      patchCache((old) => old.filter((e) => !idSet.has(e.id)));
      return { prev };
    },
    onError: (_e, _v, ctx) =>
      ctx?.prev && qc.setQueryData(calendarKey, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["calendar"] }),
  });

  const bulkReassign = useMutation({
    mutationFn: (vars: { ids: string[]; employeeId: string }) =>
      apiFetch("/api/calendar/batch", {
        method: "POST",
        body: JSON.stringify({
          action: "reassign",
          ids: vars.ids,
          employeeId: vars.employeeId,
        }),
      }),
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: calendarKey });
      const prev = qc.getQueryData<CalendarEntryDTO[]>(calendarKey);
      const idSet = new Set(vars.ids);
      patchCache((old) =>
        old.map((e) =>
          idSet.has(e.id)
            ? { ...e, employeeId: vars.employeeId, type: "Manual_Override" }
            : e
        )
      );
      return { prev };
    },
    onError: (_e, _v, ctx) =>
      ctx?.prev && qc.setQueryData(calendarKey, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["calendar"] }),
  });

  const bulkPending = bulkDelete.isPending || bulkReassign.isPending;

  function onDragStart(e: DragStartEvent) {
    setActiveEntry((e.active.data.current?.entry as CalendarEntryDTO) ?? null);
  }

  function onDragEnd(e: DragEndEvent) {
    setActiveEntry(null);
    const { active, over } = e;
    if (!over) return;
    const overId = String(over.id);
    if (!overId.startsWith("day:")) return;
    const targetKey = overId.slice(4);
    const targetDate = new Date(`${targetKey}T00:00:00.000Z`);
    if (isUtcWeekend(targetDate)) return; // can't drop on a holiday
    const entry = active.data.current?.entry as CalendarEntryDTO | undefined;
    if (!entry || dayKey(new Date(entry.date)) === targetKey) return;
    editEntry.mutate({ id: entry.id, date: targetDate.toISOString() });
  }

  return (
    <main className="relative z-10 flex-1 p-4 lg:p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">
          <span className="text-gradient">{format(month, "MMMM")}</span>{" "}
          <span className="text-slate-600">{format(month, "yyyy")}</span>
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMonth(startOfMonth(new Date()))}
            className="rounded-lg border border-black/10 bg-white/60 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-white/80 hover:text-slate-900"
          >
            Today
          </button>
          <button
            onClick={() => setMonth((m) => addMonths(m, -1))}
            className="rounded-lg border border-black/10 bg-white/60 p-1.5 text-slate-700 transition hover:bg-white/80 hover:text-slate-900"
            aria-label="Previous month"
          >
            <IconChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setMonth((m) => addMonths(m, 1))}
            className="rounded-lg border border-black/10 bg-white/60 p-1.5 text-slate-700 transition hover:bg-white/80 hover:text-slate-900"
            aria-label="Next month"
          >
            <IconChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/60 px-3 py-1 text-xs text-slate-600">
        <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
        Double-click to edit · tick to multi-select · weekends are holidays
      </p>

      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <div className="glass overflow-hidden rounded-2xl shadow-xl shadow-black/10">
          <div className="grid grid-cols-7 border-b border-black/10 bg-white/60">
            {WEEKDAYS.map((d, i) => (
              <div
                key={d}
                className={cnHeader(i)}
              >
                {d}
              </div>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={monthKey}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-7"
            >
              {days.map((date) => (
                <DayCell
                  key={dayKey(date)}
                  date={date}
                  month={month}
                  entries={entriesByDay.get(dayKey(date)) ?? []}
                  employeeMap={employeeMap}
                  selectedIds={selectedIds}
                  onToggleSelect={toggleSelect}
                  onOpen={setMenuEntry}
                  onAdd={setAddDate}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <DragOverlay>
          {activeEntry ? (
            <ChipPreview
              entry={activeEntry}
              employee={employeeMap.get(activeEntry.employeeId)}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      <ManualAddDialog
        date={addDate}
        employees={employees}
        pending={addManual.isPending}
        onClose={() => setAddDate(null)}
        onSubmit={(employeeId, daysCount) => {
          if (!addDate) return;
          addManual.mutate(
            {
              employeeId,
              startDate: localDayToUtcIso(addDate),
              days: daysCount,
            },
            { onSuccess: () => setAddDate(null) }
          );
        }}
      />

      <ChipMenu
        entry={menuEntry}
        employees={employees}
        pending={editEntry.isPending || removeEntry.isPending}
        onClose={() => setMenuEntry(null)}
        onReassign={(employeeId) => {
          if (!menuEntry || employeeId === menuEntry.employeeId) return;
          editEntry.mutate({ id: menuEntry.id, employeeId });
          setMenuEntry(null);
        }}
        onRemove={() => {
          if (!menuEntry) return;
          removeEntry.mutate(menuEntry.id);
          setMenuEntry(null);
        }}
      />

      <SelectionToolbar
        count={selectedIds.size}
        pending={bulkPending}
        onReassign={() => setBulkOpen(true)}
        onDelete={() => {
          bulkDelete.mutate([...selectedIds]);
          clearSelection();
        }}
        onClear={clearSelection}
      />

      <BulkReassignDialog
        open={bulkOpen}
        count={selectedIds.size}
        employees={employees}
        pending={bulkReassign.isPending}
        onClose={() => setBulkOpen(false)}
        onSubmit={(employeeId) => {
          bulkReassign.mutate({ ids: [...selectedIds], employeeId });
          setBulkOpen(false);
          clearSelection();
        }}
      />
    </main>
  );
}

/** Weekday-header styling — Sat/Sun (indices 5,6) are dimmed as holidays. */
function cnHeader(index: number): string {
  const base =
    "px-2 py-2 text-center text-xs font-medium uppercase tracking-wide";
  return index >= 5 ? `${base} text-slate-400` : `${base} text-slate-500`;
}
