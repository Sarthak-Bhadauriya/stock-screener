import { TIMEFRAME_WINDOWS } from "@/lib/market-constants";
import { round } from "@/lib/utils";
import type { Candle, TimeframeKey } from "@/types/market";

const STEP_MAP: Record<Exclude<TimeframeKey, "1D">, number> = {
  "1W": 5,
  "1M": 1,
  "3M": 1,
  "1Y": 1,
  "5Y": 5,
};

export function selectTimeframeCandles(candles: Candle[], timeframe: TimeframeKey) {
  const window = TIMEFRAME_WINDOWS[timeframe];
  const sliced = candles.slice(-window);

  if (timeframe === "1D") {
    const last = sliced[sliced.length - 1];
    return last ? [last] : [];
  }

  return aggregateCandles(sliced, STEP_MAP[timeframe as Exclude<TimeframeKey, "1D">] ?? 1);
}

export function aggregateCandles(candles: Candle[], size: number) {
  if (size <= 1) {
    return candles;
  }

  const aggregated: Candle[] = [];

  for (let index = 0; index < candles.length; index += size) {
    const chunk = candles.slice(index, index + size);

    if (chunk.length === 0) {
      continue;
    }

    aggregated.push({
      time: chunk[chunk.length - 1]!.time,
      open: chunk[0]!.open,
      high: round(Math.max(...chunk.map((candle) => candle.high)), 2),
      low: round(Math.min(...chunk.map((candle) => candle.low)), 2),
      close: chunk[chunk.length - 1]!.close,
      volume: Math.round(chunk.reduce((sum, candle) => sum + candle.volume, 0)),
    });
  }

  return aggregated;
}
