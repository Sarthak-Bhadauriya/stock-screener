"use client";

import { cn } from "@/lib/utils";
import { useStockStore } from "@/stores/stock-store";

const STATUS_STYLES = {
  connected: "bg-emerald-500",
  connecting: "bg-amber-500",
  reconnecting: "bg-amber-500",
  disconnected: "bg-rose-500",
} as const;

export function ScreenerHeader({
  totalCount,
  visibleCount,
  filterTimeMs,
}: {
  totalCount: number;
  visibleCount: number;
  filterTimeMs: number;
}) {
  const connectionStatus = useStockStore((state) => state.connectionStatus);
  const isFilterPanelCollapsed = useStockStore((state) => state.isFilterPanelCollapsed);
  const setFilterPanelCollapsed = useStockStore((state) => state.setFilterPanelCollapsed);
  const setShortcutModalOpen = useStockStore((state) => state.setShortcutModalOpen);

  return (
    <header className="rounded-[2rem] border border-slate-200 bg-white/90 px-4 py-4 shadow-sm backdrop-blur md:px-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            aria-label={isFilterPanelCollapsed ? "Expand filters" : "Collapse filters"}
            className="mt-1 rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-700"
            onClick={() => setFilterPanelCollapsed(!isFilterPanelCollapsed)}
          >
            Filters
          </button>
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500">
              Real-time stock screener
            </p>
            <h1 className="text-2xl font-semibold text-slate-900">
              5,000+ Indian equities with live screening
            </h1>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Matches</div>
            <div className="mt-1 text-lg font-semibold text-slate-900">
              {visibleCount.toLocaleString("en-IN")} / {totalCount.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Filter time</div>
            <div suppressHydrationWarning className="mt-1 text-lg font-semibold text-slate-900">{filterTimeMs.toFixed(2)}ms</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500">WebSocket</div>
            <div className="mt-1 flex items-center gap-2 text-lg font-semibold capitalize text-slate-900">
              <span className={cn("h-3 w-3 rounded-full", STATUS_STYLES[connectionStatus])} />
              {connectionStatus}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-600">
        <p>Sub-200ms filter instrumentation is active on the current dataset.</p>
        <button
          type="button"
          className="rounded-full border border-slate-200 px-3 py-1 text-slate-700"
          onClick={() => setShortcutModalOpen(true)}
        >
          ? Shortcuts
        </button>
      </div>
    </header>
  );
}
