"use client";

import { useState } from "react";
import { IconTrash, IconUserShare, IconX } from "@tabler/icons-react";

export function SelectionToolbar({
  count,
  pending,
  onReassign,
  onDelete,
  onClear,
}: {
  count: number;
  pending: boolean;
  onReassign: () => void;
  onDelete: () => void;
  onClear: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  if (count === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4">
      <div className="glass pointer-events-auto flex items-center gap-2 rounded-2xl px-3 py-2 shadow-[0_10px_40px_-10px_rgba(45,212,191,0.5)] animate-fade-in">
        <span className="px-2 text-sm font-medium">
          <span className="text-gradient">{count}</span> selected
        </span>
        <span className="h-5 w-px bg-white/10" />

        {confirming ? (
          <>
            <span className="px-1 text-sm text-rose-600">Delete {count}?</span>
            <button
              onClick={() => {
                onDelete();
                setConfirming(false);
              }}
              disabled={pending}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-rose-500 disabled:opacity-50"
            >
              Confirm
            </button>
            <button
              onClick={() => setConfirming(false)}
              className="rounded-lg border border-black/10 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-white/60"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={onReassign}
              disabled={pending}
              className="btn-gradient inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-white transition disabled:opacity-50"
            >
              <IconUserShare className="h-4 w-4" />
              Reassign
            </button>
            <button
              onClick={() => setConfirming(true)}
              disabled={pending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-1.5 text-sm text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50"
            >
              <IconTrash className="h-4 w-4" />
              Delete
            </button>
            <button
              onClick={onClear}
              aria-label="Clear selection"
              className="rounded-lg p-1.5 text-slate-600 transition hover:bg-white/60 hover:text-slate-900"
            >
              <IconX className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
