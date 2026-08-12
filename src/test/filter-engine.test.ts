import { describe, it, expect } from 'vitest';
import { filterStocks, sortStocks } from '@/lib/filter-engine';
import type { Stock, ActiveFilter, SortConfig } from '@/types/market';

describe('Filter Engine', () => {
  const mockStocks = [
    { symbol: 'A', marketCap: 1000, pe: 10, sector: 'IT' },
    { symbol: 'B', marketCap: 2000, pe: 20, sector: 'Banking' },
    { symbol: 'C', marketCap: 3000, pe: 30, sector: 'IT' },
  ] as Stock[];

  const context = { watchlist: new Set(['A']) };

  it('filters with eq operator', () => {
    const filters: ActiveFilter[] = [
      { id: '1', field: 'sector', operator: 'eq', value: 'IT', controlType: 'single' }
    ];
    const { rows } = filterStocks(mockStocks, filters, { column: 'marketCap', direction: 'asc' }, context);
    expect(rows.length).toBe(2);
    expect(rows[0]!.symbol).toBe('A');
    expect(rows[1]!.symbol).toBe('C');
  });

  it('filters with between operator', () => {
    const filters: ActiveFilter[] = [
      { id: '1', field: 'marketCap', operator: 'between', value: [1500, 2500], controlType: 'range' }
    ];
    const { rows } = filterStocks(mockStocks, filters, { column: 'marketCap', direction: 'asc' }, context);
    expect(rows.length).toBe(1);
    expect(rows[0]!.symbol).toBe('B');
  });

  it('filters with in operator', () => {
    const filters: ActiveFilter[] = [
      { id: '1', field: 'sector', operator: 'in', value: ['Banking'], controlType: 'multi' }
    ];
    const { rows } = filterStocks(mockStocks, filters, { column: 'marketCap', direction: 'asc' }, context);
    expect(rows.length).toBe(1);
    expect(rows[0]!.symbol).toBe('B');
  });

  it('handles combinatorial AND logic', () => {
    const filters: ActiveFilter[] = [
      { id: '1', field: 'sector', operator: 'eq', value: 'IT', controlType: 'single' },
      { id: '2', field: 'pe', operator: 'gt', value: '15', controlType: 'single' }
    ];
    const { rows } = filterStocks(mockStocks, filters, { column: 'marketCap', direction: 'asc' }, context);
    expect(rows.length).toBe(1);
    expect(rows[0]!.symbol).toBe('C'); // IT and PE > 15
  });

  it('handles custom watchlist filter', () => {
    const filters: ActiveFilter[] = [
      { id: '1', field: 'watchlistOnly', operator: 'bool', value: true, controlType: 'boolean' }
    ];
    const { rows } = filterStocks(mockStocks, filters, { column: 'marketCap', direction: 'asc' }, context);
    expect(rows.length).toBe(1);
    expect(rows[0]!.symbol).toBe('A');
  });
  
  it('measures execution performance', () => {
    // Generate many stocks
    const largeStocks = Array.from({ length: 5000 }, (_, i) => ({
      symbol: `SYM${i}`,
      marketCap: i,
      pe: i % 50,
      sector: i % 2 === 0 ? 'IT' : 'Banking'
    })) as Stock[];
    
    const filters: ActiveFilter[] = [
      { id: '1', field: 'marketCap', operator: 'gte', value: '1000', controlType: 'single' },
      { id: '2', field: 'pe', operator: 'between', value: [10, 30], controlType: 'range' },
      { id: '3', field: 'sector', operator: 'in', value: ['IT', 'Banking'], controlType: 'multi' },
    ];
    
    const { metrics } = filterStocks(largeStocks, filters, { column: 'marketCap', direction: 'asc' }, context);
    
    expect(metrics.totalRows).toBe(5000);
    // PDF requirement < 200ms
    expect(metrics.filterTimeMs + metrics.sortTimeMs).toBeLessThan(200);
  });
});

describe('Sort Engine', () => {
  const mockStocks = [
    { symbol: 'A', marketCap: 3000 },
    { symbol: 'B', marketCap: 1000 },
    { symbol: 'C', marketCap: 2000 },
  ] as Stock[];

  it('sorts ascending correctly', () => {
    const { sorted } = sortStocks(mockStocks, { column: 'marketCap', direction: 'asc' });
    expect(sorted[0]!.symbol).toBe('B');
    expect(sorted[1]!.symbol).toBe('C');
    expect(sorted[2]!.symbol).toBe('A');
  });

  it('sorts descending correctly', () => {
    const { sorted } = sortStocks(mockStocks, { column: 'marketCap', direction: 'desc' });
    expect(sorted[0]!.symbol).toBe('A');
    expect(sorted[1]!.symbol).toBe('C');
    expect(sorted[2]!.symbol).toBe('B');
  });
});
