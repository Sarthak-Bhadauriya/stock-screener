import type { Candle, VolumeProfileBucket } from "@/types/market";
import { clamp, round } from "@/lib/utils";

export function calculateSma(values: number[], period: number) {
  const result: Array<number | null> = new Array(values.length).fill(null);

  if (period <= 0) {
    return result;
  }

  let sum = 0;

  for (let index = 0; index < values.length; index += 1) {
    sum += values[index]!;

    if (index >= period) {
      sum -= values[index - period]!;
    }

    if (index >= period - 1) {
      result[index] = round(sum / period, 4);
    }
  }

  return result;
}

export function calculateEma(values: number[], period: number) {
  const result: Array<number | null> = new Array(values.length).fill(null);

  if (values.length < period || period <= 0) {
    return result;
  }

  const sma = calculateSma(values, period);
  const multiplier = 2 / (period + 1);
  let previous = sma[period - 1]!;
  result[period - 1] = round(previous, 4);

  for (let index = period; index < values.length; index += 1) {
    previous = values[index]! * multiplier + previous * (1 - multiplier);
    result[index] = round(previous, 4);
  }

  return result;
}

export function calculateBollingerBands(values: number[], period = 20, multiplier = 2) {
  const middle = calculateSma(values, period);
  const upper: Array<number | null> = new Array(values.length).fill(null);
  const lower: Array<number | null> = new Array(values.length).fill(null);

  for (let index = period - 1; index < values.length; index += 1) {
    const window = values.slice(index - period + 1, index + 1);
    const mean = middle[index]!;
    const variance = window.reduce((sum, value) => sum + (value - mean) ** 2, 0) / period;
    const deviation = Math.sqrt(variance);
    upper[index] = round(mean + multiplier * deviation, 4);
    lower[index] = round(mean - multiplier * deviation, 4);
  }

  return { upper, middle, lower };
}

export function calculateRsi(values: number[], period = 14) {
  const result: Array<number | null> = new Array(values.length).fill(null);

  if (values.length <= period) {
    return result;
  }

  const gains: number[] = [];
  const losses: number[] = [];

  for (let index = 1; index < values.length; index += 1) {
    const change = values[index]! - values[index - 1]!;
    gains.push(Math.max(change, 0));
    losses.push(Math.abs(Math.min(change, 0)));
  }

  let averageGain =
    gains.slice(0, period).reduce((sum, value) => sum + value, 0) / period;
  let averageLoss =
    losses.slice(0, period).reduce((sum, value) => sum + value, 0) / period;

  const firstIndex = period;

  if (averageLoss === 0) {
    result[firstIndex] = 100;
  } else if (averageGain === 0) {
    result[firstIndex] = 0;
  } else {
    const rs = averageGain / averageLoss;
    result[firstIndex] = round(100 - 100 / (1 + rs), 4);
  }

  for (let index = period + 1; index < values.length; index += 1) {
    const gain = gains[index - 1]!;
    const loss = losses[index - 1]!;
    averageGain = (averageGain * (period - 1) + gain) / period;
    averageLoss = (averageLoss * (period - 1) + loss) / period;

    if (averageLoss === 0) {
      result[index] = 100;
    } else if (averageGain === 0) {
      result[index] = 0;
    } else {
      const rs = averageGain / averageLoss;
      result[index] = round(100 - 100 / (1 + rs), 4);
    }
  }

  return result;
}

export function calculateAtr(candles: Candle[], period = 14) {
  const trueRanges = candles.map((candle, index) => {
    if (index === 0) {
      return candle.high - candle.low;
    }

    const previousClose = candles[index - 1]!.close;
    return Math.max(
      candle.high - candle.low,
      Math.abs(candle.high - previousClose),
      Math.abs(candle.low - previousClose),
    );
  });

  return calculateSma(trueRanges, period);
}

export function calculateVolumeProfile(candles: Candle[], bucketCount = 36) {
  if (candles.length === 0) {
    return [] as VolumeProfileBucket[];
  }

  const minimum = Math.min(...candles.map((candle) => candle.low));
  const maximum = Math.max(...candles.map((candle) => candle.high));
  const spread = Math.max(maximum - minimum, 1);
  const size = spread / bucketCount;
  const buckets = Array.from({ length: bucketCount }, (_, index) => ({
    lower: round(minimum + index * size, 4),
    upper: round(minimum + (index + 1) * size, 4),
    volume: 0,
  }));

  candles.forEach((candle) => {
    const typicalPrice = (candle.high + candle.low + candle.close) / 3;
    const bucketIndex = clamp(Math.floor((typicalPrice - minimum) / size), 0, bucketCount - 1);
    buckets[bucketIndex]!.volume += candle.volume;
  });

  return buckets.map((bucket) => ({
    ...bucket,
    volume: round(bucket.volume, 2),
  }));
}

export function calculateTechnicalSnapshot(candles: Candle[]) {
  const closes = candles.map((candle) => candle.close);
  const sma50 = calculateSma(closes, 50);
  const sma200 = calculateSma(closes, 200);
  const ema12 = calculateEma(closes, 12);
  const ema26 = calculateEma(closes, 26);
  const bollinger = calculateBollingerBands(closes, 20, 2);
  const rsi = calculateRsi(closes, 14);
  const atr = calculateAtr(candles, 14);
  const lastIndex = closes.length - 1;
  const lastPrice = closes[lastIndex] ?? 0;
  const latestSma50 = sma50[lastIndex] ?? lastPrice;
  const latestSma200 = sma200[lastIndex] ?? lastPrice;
  const latestEma12 = ema12[lastIndex] ?? lastPrice;
  const latestEma26 = ema26[lastIndex] ?? lastPrice;
  const upper = bollinger.upper[lastIndex] ?? lastPrice;
  const middle = bollinger.middle[lastIndex] ?? lastPrice;
  const lower = bollinger.lower[lastIndex] ?? lastPrice;
  const latestRsi = rsi[lastIndex] ?? 50;
  const latestAtr = atr[lastIndex] ?? 0;

  return {
    sma50: round(latestSma50, 2),
    sma200: round(latestSma200, 2),
    ema12: round(latestEma12, 2),
    ema26: round(latestEma26, 2),
    bollingerUpper: round(upper, 2),
    bollingerMiddle: round(middle, 2),
    bollingerLower: round(lower, 2),
    rsi14: round(latestRsi, 2),
    atr: round(latestAtr, 2),
    macdSignal:
      Math.abs(latestEma12 - latestEma26) < lastPrice * 0.003
        ? "Neutral"
        : latestEma12 > latestEma26
          ? "Bullish Crossover"
          : "Bearish Crossover",
    priceVsSma50: lastPrice >= latestSma50 ? "Above" : "Below",
    priceVsSma200: lastPrice >= latestSma200 ? "Above" : "Below",
    bollingerBandPosition:
      lastPrice > upper
        ? "Above Upper"
        : lastPrice < lower
          ? "Below Lower"
          : "Within Bands",
  } as const;
}
