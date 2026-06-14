"use client";

import { useDraggable } from "@dnd-kit/core";
import { colorForId, initials, cn } from "@/lib/utils";
import type { CalendarEntryDTO, EmployeeDTO } from "@/lib/types";

export function AssignmentChip({
  entry,
  employee,
  selected,
  onToggleSelect,
  onOpen,
}: {
  entry: CalendarEntryDTO;
  employee?: EmployeeDTO;
  selected: boolean;
  onToggleSelect: () => void;
  /** Open the single-event menu (triggered on double-click). */
  onOpen: () => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: entry.id,
    data: { entry },
  });

  const color = colorForId(entry.employeeId);

  return (
    <div
      ref={setNodeRef}
      title={employee?.name ?? "Unknown"}
      className={cn(
        "flex w-full items-center gap-1 rounded-md px-1 py-1 text-[11px] font-medium text-white transition",
        isDragging ? "opacity-30" : "hover:brightness-110",
        entry.type === "Manual_Override" && "ring-1 ring-white/40",
        selected && "outline outline-2 outline-white"
      )}
      style={{ backgroundColor: color }}
    >
      <input
        type="checkbox"
        checked={selected}
        onChange={onToggleSelect}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Select ${employee?.name ?? "assignment"}`}
        className="h-3.5 w-3.5 shrink-0 cursor-pointer accent-white"
      />
      <button
        type="button"
        {...listeners}
        {...attributes}
        onDoubleClick={onOpen}
        className="flex min-w-0 flex-1 cursor-grab items-center gap-1.5 text-left active:cursor-grabbing"
      >
        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-black/20 text-[8px]">
          {initials(employee?.name ?? "?")}
        </span>
        <span className="truncate">{employee?.name ?? "Unknown"}</span>
      </button>
    </div>
  );
}
