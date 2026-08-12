import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FilterPanel } from '@/components/screener/filter-panel';

vi.mock('@/stores/stock-store', () => ({
  useStockStore: vi.fn((selector) => {
    const state = {
      activeFilters: [],
      searchTerm: '',
      setSearchTerm: vi.fn(),
      clearAllFilters: vi.fn(),
      setFilters: vi.fn(),
      isFilterPanelCollapsed: false,
    };
    return selector(state);
  })
}));

describe('FilterPanel', () => {
  it('renders filter panel correctly', () => {
    render(
      <FilterPanel 
        totalCount={5000} 
        visibleCount={100} 
        presets={[]} 
      />
    );
    
    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(screen.getByText('Showing 100 of 5,000 stocks')).toBeInTheDocument();
    expect(screen.getByText('Clear All Filters')).toBeInTheDocument();
  });
});
