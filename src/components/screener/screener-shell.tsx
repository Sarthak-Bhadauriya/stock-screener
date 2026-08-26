"use client";

import dynamic from "next/dynamic";
import { DataGrid } from "@/components/screener/data-grid";
import { FilterPanel } from "@/components/screener/filter-panel";
import { ScreenerHeader } from "@/components/screener/header";
import { KeyboardShortcutsModal } from "@/components/screener/keyboard-shortcuts-modal";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useStockScreener } from "@/hooks/use-stock-screener";
import { cn } from "@/lib/utils";
import { useStockStore } from "@/stores/stock-store";

const StockChart = dynamic(
  () => import("@/components/screener/stock-chart").then((module) => module.StockChart),
  {
    ssr: false,
    loading: () => (
      <section className="grid min-h-[32rem] place-items-center rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="text-sm text-slate-500 dark:text-slate-400">Loading chart module...</div>
      </section>
    ),
  },
);

function DataGridSkeleton() {
  return (
    <div className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 overflow-hidden min-h-[38rem]">
      <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-8"></div>
      <div className="space-y-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="flex gap-4">
            <div className="h-8 w-1/3 bg-slate-100 dark:bg-slate-800/50 rounded animate-pulse"></div>
            <div className="h-8 w-1/4 bg-slate-100 dark:bg-slate-800/50 rounded animate-pulse"></div>
            <div className="h-8 w-1/4 bg-slate-100 dark:bg-slate-800/50 rounded animate-pulse"></div>
            <div className="h-8 w-1/6 bg-slate-100 dark:bg-slate-800/50 rounded animate-pulse"></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ScreenerShell() {
  const isOnline = useOnlineStatus();
  const selectedSymbol = useStockStore((state) => state.selectedSymbol);
  const mobilePane = useStockStore((state) => state.mobilePane);
  const setMobilePane = useStockStore((state) => state.setMobilePane);
  const isShortcutModalOpen = useStockStore((state) => state.isShortcutModalOpen);
  const setShortcutModalOpen = useStockStore((state) => state.setShortcutModalOpen);
  const isChartFullscreen = useStockStore((state) => state.isChartFullscreen);
  const setFilters = useStockStore((state) => state.setFilters);
  const { rows, metrics, totalCount, visibleCount, presets, isLoading } = useStockScreener();

  return (
    <div className="min-h-screen bg-app-surface px-4 py-6 text-slate-900 dark:text-slate-50 md:px-6 xl:px-8">
      <div className="mx-auto max-w-[1680px] space-y-6">
        <ScreenerHeader
          totalCount={totalCount}
          visibleCount={visibleCount}
          filterTimeMs={metrics?.filterTimeMs ?? 0}
        />

        {!isOnline ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Working offline - prices may be stale
          </div>
        ) : null}

        {isLoading ? (
          <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
            <div className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 min-h-[38rem]">
               <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-8"></div>
               <div className="space-y-4">
                 {Array.from({ length: 8 }).map((_, i) => (
                   <div key={i} className="h-10 w-full bg-slate-100 dark:bg-slate-800/50 rounded animate-pulse"></div>
                 ))}
               </div>
            </div>
            <DataGridSkeleton />
          </div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
            <FilterPanel totalCount={totalCount} visibleCount={visibleCount} presets={presets} />

            <div className="space-y-4">
              <div className="hidden lg:flex overflow-x-auto pb-2 gap-2 hide-scrollbar">
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="whitespace-nowrap rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
                    onClick={() => setFilters(preset.filters)}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 lg:hidden">
                <button
                  type="button"
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm",
                    mobilePane === "grid"
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700",
                  )}
                  onClick={() => setMobilePane("grid")}
                >
                  Grid
                </button>
                <button
                  type="button"
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm",
                    mobilePane === "chart"
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700",
                  )}
                  onClick={() => setMobilePane("chart")}
                >
                  Chart
                </button>
              </div>

              <div className="hidden gap-6 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(360px,2fr)]">
                {!isChartFullscreen ? <DataGrid rows={rows} /> : null}
                <StockChart symbol={selectedSymbol} />
              </div>

              <div className="overflow-x-hidden lg:hidden">
                <div
                  className="flex gap-4 transition-transform duration-300"
                  style={{
                    transform:
                      mobilePane === "grid"
                        ? "translateX(0)"
                        : "translateX(calc(-100% - 1rem))",
                  }}
                >
                  <div className="w-full min-w-full snap-start">
                    <DataGrid rows={rows} />
                  </div>
                  <div className="w-full min-w-full snap-start">
                    <StockChart symbol={selectedSymbol} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <KeyboardShortcutsModal
        open={isShortcutModalOpen}
        onClose={() => setShortcutModalOpen(false)}
      />
    </div>
  );
}
