"use client";

import { cn } from "@/lib/utils";

const SHORTCUTS = [
  "Arrow keys: move active cell",
  "Enter: open the selected stock chart",
  "Space: toggle watchlist on the active row",
  "Home / End: jump to first or last row",
  "Page Up / Page Down: scroll by one viewport",
  "Tab: move between filter panel, grid, and chart",
  "?: open or close this shortcut sheet",
];

export function KeyboardShortcutsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <div
      aria-hidden={!open}
      className={cn(
        "fixed inset-0 z-50 transition-all",
        open ? "pointer-events-auto bg-slate-950/50 opacity-100" : "pointer-events-none opacity-0",
      )}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        className={cn(
          "absolute left-1/2 top-1/2 w-[min(92vw,34rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl transition-transform",
          open ? "scale-100" : "scale-95",
        )}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Keyboard shortcuts</h2>
          <button
            type="button"
            className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <div className="mt-4 space-y-2 text-sm text-slate-600">
          {SHORTCUTS.map((shortcut) => (
            <div key={shortcut} className="rounded-xl bg-slate-50 px-3 py-2">
              {shortcut}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
