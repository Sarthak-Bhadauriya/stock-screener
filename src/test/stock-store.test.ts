import { describe, it, expect, beforeEach } from 'vitest';
import { useStockStore } from '@/stores/stock-store';

describe('stock-store', () => {
  beforeEach(() => {
    useStockStore.setState({
      activeFilters: [],
      searchTerm: '',
      selectedSymbol: null,
      livePrices: {},
      watchlist: [],
      pinnedColumns: ['symbol'],
    });
  });

  it('sets search term', () => {
    useStockStore.getState().setSearchTerm('AAPL');
    expect(useStockStore.getState().searchTerm).toBe('AAPL');
  });

  it('toggles watchlist', () => {
    useStockStore.getState().toggleWatchlist('AAPL');
    expect(useStockStore.getState().watchlist).toContain('AAPL');
    useStockStore.getState().toggleWatchlist('AAPL');
    expect(useStockStore.getState().watchlist).not.toContain('AAPL');
  });

  it('upserts and removes filters', () => {
    const filter = { id: 'sector', field: 'sector', operator: 'eq', value: 'IT', controlType: 'single' } as any;
    useStockStore.getState().upsertFilter(filter);
    expect(useStockStore.getState().activeFilters).toContain(filter);
    
    useStockStore.getState().removeFilter('sector');
    expect(useStockStore.getState().activeFilters.length).toBe(0);
  });

  it('clears all filters', () => {
    useStockStore.getState().setSearchTerm('AAPL');
    const filter = { id: 'sector', field: 'sector', operator: 'eq', value: 'IT', controlType: 'single' } as any;
    useStockStore.getState().upsertFilter(filter);
    
    useStockStore.getState().clearAllFilters();
    expect(useStockStore.getState().activeFilters.length).toBe(0);
    expect(useStockStore.getState().searchTerm).toBe('');
  });
  
  it('toggles pinned columns', () => {
    // Symbol is always pinned, should not be removed
    useStockStore.getState().togglePinnedColumn('symbol');
    expect(useStockStore.getState().pinnedColumns).toContain('symbol');
    
    useStockStore.getState().togglePinnedColumn('price');
    expect(useStockStore.getState().pinnedColumns).toContain('price');
    useStockStore.getState().togglePinnedColumn('price');
    expect(useStockStore.getState().pinnedColumns).not.toContain('price');
  });
});
