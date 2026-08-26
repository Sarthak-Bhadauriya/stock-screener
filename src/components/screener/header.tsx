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
  const theme = useStockStore((state) => state.theme);
  const setTheme = useStockStore((state) => state.setTheme);

  return (
    <header className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-4 py-4 shadow-sm backdrop-blur md:px-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            aria-label={isFilterPanelCollapsed ? "Expand filters" : "Collapse filters"}
            className="mt-1 rounded-full border border-slate-200 dark:border-slate-800 px-3 py-1 text-sm text-slate-700 dark:text-slate-300"
            onClick={() => setFilterPanelCollapsed(!isFilterPanelCollapsed)}
          >
            Filters
          </button>
          <button
            type="button"
            className="mt-1 rounded-full border border-slate-200 dark:border-slate-800 px-3 py-1 text-sm text-slate-700 dark:text-slate-300"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
          </button>
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">
              Real-time stock screener
            </p>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
              5,000+ Indian equities with live screening
            </h1>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Matches</div>
            <div className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-50">
              {visibleCount.toLocaleString("en-IN")} / {totalCount.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Filter time</div>
            <div suppressHydrationWarning className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-50">{filterTimeMs.toFixed(2)}ms</div>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">WebSocket</div>
            <div className="mt-1 flex items-center gap-2 text-lg font-semibold capitalize text-slate-900 dark:text-slate-50">
              <span className={cn("h-3 w-3 rounded-full", STATUS_STYLES[connectionStatus])} />
              {connectionStatus}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 text-sm text-slate-600 dark:text-slate-400">
        <p>Sub-200ms filter instrumentation is active on the current dataset.</p>
        <button
          type="button"
          className="rounded-full border border-slate-200 dark:border-slate-800 px-3 py-1 text-slate-700 dark:text-slate-300"
          onClick={() => setShortcutModalOpen(true)}
        >
          ? Shortcuts
        </button>
      </div>
    </header>
  );
}
