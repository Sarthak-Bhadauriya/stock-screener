"use client";

import { memo, useEffect, useState } from "react";
import { formatCompactIndian, formatCrore, formatInr, formatPercent, formatRatio } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { useStockStore } from "@/stores/stock-store";

export const WatchlistButton = memo(function WatchlistButton({
  symbol,
}: {
  symbol: string;
}) {
  const watchlist = useStockStore((state) => state.watchlist);
  const toggleWatchlist = useStockStore((state) => state.toggleWatchlist);
  const isActive = watchlist.includes(symbol);

  return (
    <button
      type="button"
      aria-label={isActive ? `Remove ${symbol} from watchlist` : `Add ${symbol} to watchlist`}
      className={cn(
        "grid h-7 w-7 place-items-center rounded-full border text-xs transition-colors",
        isActive
          ? "border-amber-400 dark:border-amber-500/50 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
          : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300",
      )}
      onClick={(event) => {
        event.stopPropagation();
        toggleWatchlist(symbol);
      }}
    >
      ★
    </button>
  );
});

export const SymbolCell = memo(function SymbolCell({
  symbol,
  companyName,
}: {
  symbol: string;
  companyName: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <WatchlistButton symbol={symbol} />
      <div className="min-w-0">
        <div className="font-semibold text-slate-900 dark:text-slate-50">{symbol}</div>
        <div className="truncate text-xs text-slate-500 dark:text-slate-400">{companyName}</div>
      </div>
    </div>
  );
});

export const PriceCell = memo(function PriceCell({
  value,
}: {
  value: number;
}) {
  const [flashClass, setFlashClass] = useState("");
  const [previous, setPrevious] = useState(value);

  useEffect(() => {
    if (value === previous) {
      return;
    }

    setFlashClass(value > previous ? "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400" : "bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-400");
    setPrevious(value);
    const timeoutId = window.setTimeout(() => setFlashClass(""), 300);
    return () => window.clearTimeout(timeoutId);
  }, [previous, value]);

  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2 py-1 font-medium transition-colors duration-300",
        flashClass,
      )}
    >
      {formatInr(value)}
    </span>
  );
});

export const ChangeCell = memo(function ChangeCell({
  value,
}: {
  value: number;
}) {
  const positive = value >= 0;
  return (
    <span className={cn("inline-flex items-center gap-1 font-medium", positive ? "text-emerald-600" : "text-rose-600")}>
      <span aria-hidden>{positive ? "▲" : "▼"}</span>
      {formatPercent(Math.abs(value))}
    </span>
  );
});

export const VolumeCell = memo(function VolumeCell({
  value,
}: {
  value: number;
}) {
  return <span>{formatCompactIndian(value)}</span>;
});

export const MarketCapCell = memo(function MarketCapCell({
  value,
}: {
  value: number;
}) {
  return <span>{formatCrore(value)}</span>;
});

export const RSICell = memo(function RSICell({
  value,
}: {
  value: number;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2 py-1 font-medium",
        value < 30
          ? "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400"
          : value > 70
            ? "bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-400"
            : "bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-400",
      )}
    >
      {formatRatio(value)}
    </span>
  );
});
