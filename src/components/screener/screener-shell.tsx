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
      <section className="grid min-h-[32rem] place-items-center rounded-[2rem] border border-slate-200 bg-white shadow-sm">
        <div className="text-sm text-slate-500">Loading chart module...</div>
      </section>
    ),
  },
);

export function ScreenerShell() {
  const isOnline = useOnlineStatus();
  const selectedSymbol = useStockStore((state) => state.selectedSymbol);
  const mobilePane = useStockStore((state) => state.mobilePane);
  const setMobilePane = useStockStore((state) => state.setMobilePane);
  const isShortcutModalOpen = useStockStore((state) => state.isShortcutModalOpen);
  const setShortcutModalOpen = useStockStore((state) => state.setShortcutModalOpen);
  const isChartFullscreen = useStockStore((state) => state.isChartFullscreen);
  const { rows, metrics, totalCount, visibleCount, presets, isLoading } = useStockScreener();

  return (
    <div className="min-h-screen bg-app-surface px-4 py-6 text-slate-900 md:px-6 xl:px-8">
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
          <div className="rounded-[2rem] border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
            Loading 5,000+ stock records...
          </div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
            <FilterPanel totalCount={totalCount} visibleCount={visibleCount} presets={presets} />

            <div className="space-y-4">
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
