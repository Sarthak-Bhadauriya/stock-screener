import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatCompactNumber,
  formatPercent,
  formatVolume,
  formatDate,
  formatTime
} from '@/lib/formatters';

describe('formatters', () => {
  it('formatCurrency', () => {
    expect(formatCurrency(1234.56)).toBe('₹1,234.56');
    expect(formatCurrency(null)).toBe('-');
  });

  it('formatCompactNumber', () => {
    expect(formatCompactNumber(1200)).toBe('1.2K');
    expect(formatCompactNumber(1500000)).toBe('1.5M');
    expect(formatCompactNumber(null)).toBe('-');
  });

  it('formatPercent', () => {
    expect(formatPercent(5.2)).toBe('5.20%');
    expect(formatPercent(null)).toBe('-');
  });

  it('formatVolume', () => {
    expect(formatVolume(1000)).toBe('1,000');
    expect(formatVolume(null)).toBe('-');
  });

  it('formatDate and formatTime', () => {
    const d = new Date('2024-01-01T12:00:00Z');
    expect(formatDate(d)).toBeDefined();
    expect(formatTime(d.getTime())).toBeDefined();
  });
});
