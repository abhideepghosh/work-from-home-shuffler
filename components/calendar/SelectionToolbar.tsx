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
      <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-white/10 bg-[#0c0c14]/95 px-3 py-2 shadow-2xl backdrop-blur-xl animate-fade-in">
        <span className="px-2 text-sm font-medium">
          {count} selected
        </span>
        <span className="h-5 w-px bg-white/10" />

        {confirming ? (
          <>
            <span className="px-1 text-sm text-rose-300">Delete {count}?</span>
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
              className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 transition hover:bg-white/5"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={onReassign}
              disabled={pending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/5 disabled:opacity-50"
            >
              <IconUserShare className="h-4 w-4" />
              Reassign
            </button>
            <button
              onClick={() => setConfirming(true)}
              disabled={pending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-1.5 text-sm text-rose-400 transition hover:bg-rose-500/10 disabled:opacity-50"
            >
              <IconTrash className="h-4 w-4" />
              Delete
            </button>
            <button
              onClick={onClear}
              aria-label="Clear selection"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              <IconX className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
