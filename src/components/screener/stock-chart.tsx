"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ColorType, CrosshairMode, LineStyle, createChart, CandlestickSeries, LineSeries } from "lightweight-charts";
import { fetchStock, fetchStockFundamentals, fetchStockHistory } from "@/lib/api";
import { formatCrore, formatInr, formatPercent } from "@/lib/formatters";
import {
  calculateBollingerBands,
  calculateEma,
  calculateRsi,
  calculateSma,
  calculateVolumeProfile,
} from "@/lib/indicators";
import { DEFAULT_INDICATOR_VISIBILITY, TIMEFRAME_WINDOWS } from "@/lib/market-constants";
import { selectTimeframeCandles } from "@/lib/timeframes";
import { cn } from "@/lib/utils";
import { useStockStore } from "@/stores/stock-store";
import type { Candle, IndicatorVisibility, TimeframeKey } from "@/types/market";

interface TooltipState {
  open: boolean;
  left: number;
  top: number;
  priceText: string;
  volumeText: string;
  timeText: string;
}

const INITIAL_TOOLTIP: TooltipState = {
  open: false,
  left: 0,
  top: 0,
  priceText: "",
  volumeText: "",
  timeText: "",
};

function buildOverlaySeries(candles: Candle[]) {
  const closes = candles.map((candle) => candle.close);

  return {
    sma20: calculateSma(closes, 20),
    sma50: calculateSma(closes, 50),
    sma200: calculateSma(closes, 200),
    ema12: calculateEma(closes, 12),
    ema26: calculateEma(closes, 26),
    bollinger: calculateBollingerBands(closes, 20, 2),
    rsi: calculateRsi(closes, 14),
  };
}

export function StockChart({ symbol }: { symbol: string | null }) {
  const isChartFullscreen = useStockStore((state) => state.isChartFullscreen);
  const toggleChartFullscreen = useStockStore((state) => state.toggleChartFullscreen);
  const theme = useStockStore((state) => state.theme);
  const livePrice = useStockStore((state) => (symbol ? state.livePrices[symbol] : undefined));
  const chartRef = useRef<HTMLDivElement | null>(null);
  const rsiRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [timeframe, setTimeframe] = useState<TimeframeKey>("1Y");
  const [indicators, setIndicators] = useState<IndicatorVisibility>(DEFAULT_INDICATOR_VISIBILITY);
  const [tooltip, setTooltip] = useState<TooltipState>(INITIAL_TOOLTIP);

  const stockQuery = useQuery({
    queryKey: ["stock", symbol],
    queryFn: () => fetchStock(symbol!),
    enabled: Boolean(symbol),
    staleTime: 30000,
  });

  const historyQuery = useQuery({
    queryKey: ["history", symbol],
    queryFn: () => fetchStockHistory(symbol!),
    enabled: Boolean(symbol),
    staleTime: 30000,
  });

  const fundamentalsQuery = useQuery({
    queryKey: ["fundamentals", symbol],
    queryFn: () => fetchStockFundamentals(symbol!),
    enabled: Boolean(symbol),
    staleTime: 30000,
  });

  const renderedCandles = useMemo(() => {
    const candles = historyQuery.data ?? [];
    if (candles.length === 0) {
      return [];
    }

    const selected = selectTimeframeCandles(candles, timeframe);

    if (!livePrice) {
      return selected;
    }

    const last = selected[selected.length - 1];
    if (!last) {
      return selected;
    }

    return [
      ...selected.slice(0, -1),
      {
        ...last,
        close: livePrice.price,
        high: Math.max(last.high, livePrice.price),
        low: Math.min(last.low, livePrice.price),
        volume: livePrice.volume,
      },
    ];
  }, [historyQuery.data, livePrice, timeframe]);

  const overlaySeries = useMemo(() => buildOverlaySeries(renderedCandles), [renderedCandles]);
  const volumeProfile = useMemo(() => calculateVolumeProfile(renderedCandles, 30), [renderedCandles]);

  useEffect(() => {
    if (symbol) {
      panelRef.current?.focus();
    }
  }, [symbol]);

  useEffect(() => {
    const container = chartRef.current;
    const rsiContainer = rsiRef.current;

    if (!container || !rsiContainer || renderedCandles.length === 0) {
      return;
    }

    const isDark = theme === "dark";
    const chartBg = isDark ? "#0f172a" : "#ffffff";
    const textColor = isDark ? "#94a3b8" : "#475569";
    const gridColor = isDark ? "#1e293b" : "#e2e8f0";

    const chart = createChart(container, {
      width: container.clientWidth,
      height: isChartFullscreen ? 520 : 360,
      layout: {
        background: { type: ColorType.Solid, color: chartBg },
        textColor: textColor,
      },
      grid: {
        vertLines: { color: gridColor },
        horzLines: { color: isDark ? "#1e293b" : "#f1f5f9" },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: gridColor },
      timeScale: { borderColor: gridColor, timeVisible: true },
    });

    const rsiChart = createChart(rsiContainer, {
      width: rsiContainer.clientWidth,
      height: 120,
      layout: {
        background: { type: ColorType.Solid, color: chartBg },
        textColor: textColor,
      },
      grid: {
        vertLines: { color: isDark ? "#1e293b" : "#f1f5f9" },
        horzLines: { color: isDark ? "#0f172a" : "#f8fafc" },
      },
      rightPriceScale: { borderColor: gridColor },
      timeScale: { borderColor: gridColor, visible: false },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#16a34a",
      downColor: "#dc2626",
      borderVisible: false,
      wickUpColor: "#16a34a",
      wickDownColor: "#dc2626",
    });

    candleSeries.setData(
      renderedCandles.map((candle) => ({
        time: candle.time,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
      })),
    );

    if (indicators.sma) {
      const sma20Series = chart.addSeries(LineSeries, { color: "#0f766e", lineWidth: 2 });
      const sma50Series = chart.addSeries(LineSeries, { color: "#2563eb", lineWidth: 2 });
      const sma200Series = chart.addSeries(LineSeries, { color: "#7c3aed", lineWidth: 2 });
      sma20Series.setData(renderedCandles.map((candle, index) => ({ time: candle.time, value: overlaySeries.sma20[index] ?? candle.close })).slice(19));
      sma50Series.setData(renderedCandles.map((candle, index) => ({ time: candle.time, value: overlaySeries.sma50[index] ?? candle.close })).slice(49));
      sma200Series.setData(renderedCandles.map((candle, index) => ({ time: candle.time, value: overlaySeries.sma200[index] ?? candle.close })).slice(199));
    }

    if (indicators.ema) {
      const ema12Series = chart.addSeries(LineSeries, { color: "#f97316", lineWidth: 2, lineStyle: LineStyle.Dashed });
      const ema26Series = chart.addSeries(LineSeries, { color: "#0f172a", lineWidth: 2, lineStyle: LineStyle.Dotted });
      ema12Series.setData(renderedCandles.map((candle, index) => ({ time: candle.time, value: overlaySeries.ema12[index] ?? candle.close })).slice(11));
      ema26Series.setData(renderedCandles.map((candle, index) => ({ time: candle.time, value: overlaySeries.ema26[index] ?? candle.close })).slice(25));
    }

    if (indicators.bollinger) {
      const upperSeries = chart.addSeries(LineSeries, { color: "#8b5cf6", lineWidth: 1 });
      const middleSeries = chart.addSeries(LineSeries, { color: "#a78bfa", lineWidth: 1 });
      const lowerSeries = chart.addSeries(LineSeries, { color: "#8b5cf6", lineWidth: 1 });
      upperSeries.setData(renderedCandles.map((candle, index) => ({ time: candle.time, value: overlaySeries.bollinger.upper[index] ?? candle.close })).slice(19));
      middleSeries.setData(renderedCandles.map((candle, index) => ({ time: candle.time, value: overlaySeries.bollinger.middle[index] ?? candle.close })).slice(19));
      lowerSeries.setData(renderedCandles.map((candle, index) => ({ time: candle.time, value: overlaySeries.bollinger.lower[index] ?? candle.close })).slice(19));
    }

    if (indicators.rsi) {
      const rsiSeries = rsiChart.addSeries(LineSeries, { color: "#0ea5e9", lineWidth: 2 });
      const overboughtSeries = rsiChart.addSeries(LineSeries, { color: "#ef4444", lineWidth: 1, lineStyle: LineStyle.Dashed });
      const oversoldSeries = rsiChart.addSeries(LineSeries, { color: "#22c55e", lineWidth: 1, lineStyle: LineStyle.Dashed });
      rsiSeries.setData(renderedCandles.map((candle, index) => ({ time: candle.time, value: overlaySeries.rsi[index] ?? 50 })).slice(14));
      overboughtSeries.setData(renderedCandles.map((candle) => ({ time: candle.time, value: 70 })));
      oversoldSeries.setData(renderedCandles.map((candle) => ({ time: candle.time, value: 30 })));
    }

    chart.subscribeCrosshairMove((event) => {
      const dataPoint = event.seriesData.get(candleSeries);

      if (!event.point || !dataPoint) {
        setTooltip(INITIAL_TOOLTIP);
        return;
      }

      const candle = renderedCandles.find((entry) => entry.time === event.time);
      const close = (dataPoint as { close: number }).close;
      setTooltip({
        open: true,
        left: event.point.x + 16,
        top: Math.max(16, event.point.y - 56),
        priceText: formatInr(close),
        volumeText: candle ? candle.volume.toLocaleString("en-IN") : "-",
        timeText: String(event.time),
      });
    });

    chart.timeScale().fitContent();
    rsiChart.timeScale().fitContent();

    const resizeObserver = new ResizeObserver(() => {
      chart.applyOptions({ width: container.clientWidth });
      rsiChart.applyOptions({ width: rsiContainer.clientWidth });
    });

    resizeObserver.observe(container);
    resizeObserver.observe(rsiContainer);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      rsiChart.remove();
    };
  }, [indicators, isChartFullscreen, overlaySeries, renderedCandles, theme]);

  if (!symbol) {
    return (
      <section className="grid min-h-[32rem] place-items-center rounded-[2rem] border border-dashed border-slate-300 bg-white dark:bg-slate-900 p-6 text-center text-slate-500 dark:text-slate-400 shadow-sm">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Interactive chart</h2>
          <p className="mt-2 max-w-sm">
            Select a stock row from the screener grid to open its candlestick chart,
            indicator overlays, and fundamentals.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="chart-panel"
      ref={panelRef}
      tabIndex={0}
      className={cn(
        "rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm outline-none",
        isChartFullscreen && "col-span-full",
      )}
    >
      <div className="flex flex-col gap-4 border-b border-slate-100 dark:border-slate-800/50 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Selected stock</p>
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">
              {stockQuery.data?.symbol} · {stockQuery.data?.companyName}
            </h2>
            <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-500 dark:text-slate-400">
              <span>{stockQuery.data?.sector}</span>
              <span>{stockQuery.data?.industry}</span>
              <span>{stockQuery.data?.marketCapCategory}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["1D", "1W", "1M", "3M", "1Y", "5Y"] as TimeframeKey[]).map((value) => (
              <button
                key={value}
                type="button"
                className={cn(
                  "rounded-full border px-3 py-1 text-sm",
                  timeframe === value
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300",
                )}
                onClick={() => setTimeframe(value)}
              >
                {value}
              </button>
            ))}
            <button
              type="button"
              className="rounded-full border border-slate-200 dark:border-slate-800 px-3 py-1 text-sm text-slate-700 dark:text-slate-300"
              onClick={toggleChartFullscreen}
            >
              {isChartFullscreen ? "Exit Full Screen" : "Full Screen"}
            </button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Current price</div>
            <div className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-50">
              {formatInr(livePrice?.price ?? stockQuery.data?.lastPrice ?? 0)}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Day change</div>
            <div className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-50">
              {formatPercent(stockQuery.data?.dayChangePercent ?? 0)}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Market cap</div>
            <div className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-50">
              {formatCrore(stockQuery.data?.marketCapCr ?? 0)}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">History window</div>
            <div className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-50">
              {TIMEFRAME_WINDOWS[timeframe]} bars
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(indicators) as Array<keyof IndicatorVisibility>).map((key) => (
          <button
            key={key}
            type="button"
            className={cn(
              "rounded-full border px-3 py-1 text-sm capitalize",
              indicators[key]
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400",
            )}
            onClick={() =>
              setIndicators((current) => ({
                ...current,
                [key]: !current[key],
              }))
            }
          >
            {key === "volumeProfile" ? "Volume Profile" : key}
          </button>
        ))}
      </div>

      <div className="relative mt-5">
        <div ref={chartRef} className="w-full overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800" />
        {tooltip.open ? (
          <div
            className="pointer-events-none absolute rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 shadow-lg"
            style={{ left: tooltip.left, top: tooltip.top }}
          >
            <div>{tooltip.timeText}</div>
            <div>{tooltip.priceText}</div>
            <div>Volume: {tooltip.volumeText}</div>
          </div>
        ) : null}

        {indicators.volumeProfile ? (
          <div className="pointer-events-none absolute bottom-6 right-2 top-6 flex w-24 flex-col justify-end gap-[2px]">
            {volumeProfile.map((bucket) => {
              const maxVolume = Math.max(...volumeProfile.map((item) => item.volume), 1);
              const widthPercent = (bucket.volume / maxVolume) * 100;

              return (
                <div key={`${bucket.lower}-${bucket.upper}`} className="flex items-center justify-end">
                  <div className="h-[6px] rounded-full bg-sky-200" style={{ width: `${widthPercent}%` }} />
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      <div ref={rsiRef} className="mt-4 overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800" />

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Indicator settings</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Default parameters match the brief: SMA 20/50/200, EMA 12/26, Bollinger 20/2,
            RSI 14, and Volume Profile 30 buckets.
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Fundamentals</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <div>ROE: {formatPercent(fundamentalsQuery.data?.ratios.roe ?? 0)}</div>
            <div>ROCE: {formatPercent(fundamentalsQuery.data?.ratios.roce ?? 0)}</div>
            <div>Debt / Equity: {fundamentalsQuery.data?.ratios.debtToEquity ?? 0}</div>
            <div>Dividend Yield: {formatPercent(fundamentalsQuery.data?.ratios.dividendYield ?? 0)}</div>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Technical snapshot</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <div>RSI 14: {stockQuery.data?.rsi14 ?? 0}</div>
            <div>MACD: {stockQuery.data?.macdSignal ?? "-"}</div>
            <div>Price vs SMA 50: {stockQuery.data?.priceVsSma50 ?? "-"}</div>
            <div>Price vs SMA 200: {stockQuery.data?.priceVsSma200 ?? "-"}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
