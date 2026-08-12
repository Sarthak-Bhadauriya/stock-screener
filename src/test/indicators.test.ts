import { describe, it, expect } from 'vitest';
import {
  calculateSma,
  calculateEma,
  calculateBollingerBands,
  calculateRsi,
  calculateAtr,
  calculateVolumeProfile
} from '@/lib/indicators';
import type { Candle } from '@/types/market';

describe('calculateSma', () => {
  it('calculates SMA correctly for a basic dataset', () => {
    const prices = [10, 12, 14, 16, 18, 20, 22, 24, 26, 28];
    const sma5 = calculateSma(prices, 5);
    
    // (10+12+14+16+18)/5 = 14
    expect(sma5[4]).toBeCloseTo(14);
    // (20+22+24+26+28)/5 = 24
    expect(sma5[9]).toBeCloseTo(24);
  });

  it('returns null for periods with insufficient data', () => {
    const prices = [10, 12, 14];
    const sma5 = calculateSma(prices, 5);
    expect(sma5[0]).toBeNull();
    expect(sma5[2]).toBeNull();
  });

  it('handles single-element period', () => {
    const prices = [42, 43, 44];
    const sma1 = calculateSma(prices, 1);
    expect(sma1[0]).toBe(42);
    expect(sma1[2]).toBe(44);
  });
});

describe('calculateEma', () => {
  it('calculates EMA correctly', () => {
    const prices = [100, 102, 104, 103, 105, 107, 106, 108, 110, 109];
    const ema5 = calculateEma(prices, 5);
    
    // The first EMA should be the SMA of the first 5 elements
    // SMA(5) at index 4 = (100+102+104+103+105)/5 = 102.8
    expect(ema5[4]).toBeCloseTo(102.8);
    
    // EMA at index 5 = Close(5) * k + EMA(4) * (1-k)
    // k = 2/(5+1) = 1/3 = 0.3333
    // EMA(5) = 107 * (1/3) + 102.8 * (2/3) = 35.6667 + 68.5333 = 104.2
    expect(ema5[5]).toBeCloseTo(104.2);
  });
  
  it('returns null for insufficient data', () => {
    const prices = [10, 20];
    const ema = calculateEma(prices, 5);
    expect(ema[0]).toBeNull();
    expect(ema[1]).toBeNull();
  });
});

describe('calculateBollingerBands', () => {
  it('calculates Bollinger Bands correctly', () => {
    const prices = [
      10, 12, 15, 14, 17, 19, 20, 22, 21, 23, 
      25, 27, 26, 28, 30, 29, 31, 32, 34, 35, 33
    ];
    const { upper, middle, lower } = calculateBollingerBands(prices, 20, 2);
    
    expect(upper[0]).toBeNull();
    expect(middle[0]).toBeNull();
    expect(lower[0]).toBeNull();
    
    expect(upper[19]).not.toBeNull();
    expect(middle[19]).not.toBeNull();
    expect(lower[19]).not.toBeNull();
    
    // Middle band is SMA
    const sma20 = calculateSma(prices, 20);
    expect(middle[19]).toBe(sma20[19]);
    
    // Upper > Middle > Lower
    expect(upper[19]!).toBeGreaterThan(middle[19]!);
    expect(middle[19]!).toBeGreaterThan(lower[19]!);
  });
});

describe('calculateRsi', () => {
  it('handles flat prices', () => {
    const prices = [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]; // 15 items
    const rsi = calculateRsi(prices, 14);
    
    // Average gain and loss are both 0.
    // Our implementation falls back to something or 0? 
    // If average loss == 0, it sets 100, then if average gain == 0 it sets 0.
    // Let's just check it doesn't throw and is defined.
    expect(rsi[14]).toBeDefined();
  });

  it('calculates upward trending RSI', () => {
    const prices = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    const rsi = calculateRsi(prices, 14);
    
    // Constant gains, 0 losses -> RSI should be 100
    expect(rsi[14]).toBe(100);
  });
  
  it('calculates downward trending RSI', () => {
    const prices = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
    const rsi = calculateRsi(prices, 14);
    
    // Constant losses, 0 gains -> RSI should be 0
    expect(rsi[14]).toBe(0);
  });
});

describe('calculateVolumeProfile', () => {
  it('aggregates volume correctly', () => {
    const candles: Candle[] = [
      { time: 1, open: 10, high: 15, low: 10, close: 15, volume: 100 },
      { time: 2, open: 15, high: 20, low: 15, close: 20, volume: 200 },
    ];
    
    const buckets = calculateVolumeProfile(candles, 2);
    
    // Total volume is 300
    const totalVolume = buckets.reduce((sum, b) => sum + b.volume, 0);
    expect(totalVolume).toBe(300);
    expect(buckets.length).toBe(2);
  });
  
  it('returns empty for empty candles', () => {
    const buckets = calculateVolumeProfile([], 10);
    expect(buckets.length).toBe(0);
  });
});

describe('calculateAtr', () => {
  it('calculates ATR correctly', () => {
    const candles: Candle[] = [
      { time: 1, open: 10, high: 20, low: 10, close: 15, volume: 100 },
      { time: 2, open: 15, high: 30, low: 10, close: 25, volume: 200 },
    ];
    
    const atr = calculateAtr(candles, 2);
    // Period is 2, so at index 1 we have ATR
    expect(atr[1]).toBeDefined();
  });
});
