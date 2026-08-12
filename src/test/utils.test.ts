import { describe, it, expect } from 'vitest';
import { cn, clamp, round, stableCopy } from '@/lib/utils';

describe('utils', () => {
  it('cn', () => {
    expect(cn('class1', false && 'class2', 'class3')).toBe('class1 class3');
  });

  it('clamp', () => {
    expect(clamp(5, 1, 10)).toBe(5);
    expect(clamp(0, 1, 10)).toBe(1);
    expect(clamp(15, 1, 10)).toBe(10);
  });

  it('round', () => {
    expect(round(1.2345, 2)).toBe(1.23);
    expect(round(1.2355, 2)).toBe(1.24);
  });

  it('stableCopy', () => {
    const original = [{ a: 1 }, { b: 2 }];
    const copy = stableCopy(original);
    expect(copy).toEqual([{ value: { a: 1 }, index: 0 }, { value: { b: 2 }, index: 1 }]);
  });
});
