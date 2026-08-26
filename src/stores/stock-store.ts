"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import type {
  ActiveFilter,
  ConnectionStatus,
  LivePriceUpdate,
  ScreenerMetrics,
  SortConfig,
} from "@/types/market";

interface ActiveCell {
  rowIndex: number;
  columnId: string;
}

interface StockStoreState {
  activeFilters: ActiveFilter[];
  searchTerm: string;
  sortConfig: SortConfig;
  selectedSymbol: string | null;
  livePrices: Record<string, LivePriceUpdate>;
  connectionStatus: ConnectionStatus;
  watchlist: string[];
  isFilterPanelCollapsed: boolean;
  isChartFullscreen: boolean;
  pinnedColumns: string[];
  mobilePane: "grid" | "chart";
  activeCell: ActiveCell | null;
  isShortcutModalOpen: boolean;
  metrics: ScreenerMetrics | null;
  theme: "light" | "dark";
  setSearchTerm: (value: string) => void;
  upsertFilter: (filter: ActiveFilter) => void;
  setFilters: (filters: ActiveFilter[]) => void;
  removeFilter: (filterId: string) => void;
  clearAllFilters: () => void;
  setSortConfig: (config: SortConfig) => void;
  setSelectedSymbol: (symbol: string | null) => void;
  batchUpdatePrices: (updates: LivePriceUpdate[]) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  toggleWatchlist: (symbol: string) => void;
  setFilterPanelCollapsed: (value: boolean) => void;
  toggleChartFullscreen: () => void;
  togglePinnedColumn: (columnId: string) => void;
  setMobilePane: (value: "grid" | "chart") => void;
  setActiveCell: (cell: ActiveCell | null) => void;
  setShortcutModalOpen: (value: boolean) => void;
  setMetrics: (metrics: ScreenerMetrics) => void;
  setTheme: (theme: "light" | "dark") => void;
}

export const useStockStore = create<StockStoreState>()(
  persist(
    immer((set) => ({
      activeFilters: [],
      searchTerm: "",
      sortConfig: {
        column: "marketCapCr",
        direction: "desc",
      },
      selectedSymbol: null,
      livePrices: {},
      connectionStatus: "connecting",
      watchlist: [],
      isFilterPanelCollapsed: false,
      isChartFullscreen: false,
      pinnedColumns: ["symbol"],
      mobilePane: "grid",
      activeCell: null,
      isShortcutModalOpen: false,
      metrics: null,
      theme: "light",
      setSearchTerm: (value) =>
        set((state) => {
          state.searchTerm = value;
        }),
      upsertFilter: (filter) =>
        set((state) => {
          // find if filter exists already
          let foundIt = false;
          let indexOfFilter = -1;
          for (let i = 0; i < state.activeFilters.length; i++) {
              if (state.activeFilters[i].id === filter.id) {
                  foundIt = true;
                  indexOfFilter = i;
                  break;
              }
          }
          
          if (foundIt == true) {
            // update existing
            state.activeFilters[indexOfFilter] = filter;
          } else {
            // add new
            state.activeFilters.push(filter);
          }
        }),
      setFilters: (filters) =>
        set((state) => {
          state.activeFilters = filters;
        }),
      removeFilter: (filterId) =>
        set((state) => {
          // create a new array without the deleted filter
          let newFiltersArray = [];
          for (let i = 0; i < state.activeFilters.length; i++) {
              if (state.activeFilters[i].id !== filterId) {
                  newFiltersArray.push(state.activeFilters[i]);
              }
          }
          state.activeFilters = newFiltersArray;
        }),
      clearAllFilters: () =>
        set((state) => {
          state.activeFilters = [];
          state.searchTerm = "";
        }),
      setSortConfig: (config) =>
        set((state) => {
          state.sortConfig = config;
        }),
      setSelectedSymbol: (symbol) =>
        set((state) => {
          state.selectedSymbol = symbol;
          if (symbol) {
            state.mobilePane = "chart";
          }
        }),
      batchUpdatePrices: (updates) =>
        set((state) => {
          updates.forEach((update) => {
            state.livePrices[update.symbol] = update;
          });
        }),
      setConnectionStatus: (status) =>
        set((state) => {
          state.connectionStatus = status;
        }),
      toggleWatchlist: (symbol) =>
        set((state) => {
          // check if symbol is in watchlist
          let isPresent = false;
          for (let index = 0; index < state.watchlist.length; index++) {
              if (state.watchlist[index] === symbol) {
                  isPresent = true;
              }
          }
          
          if (isPresent) {
            // remove it
            let temp = [];
            for (let i = 0; i < state.watchlist.length; i++) {
                if (state.watchlist[i] !== symbol) {
                    temp.push(state.watchlist[i]);
                }
            }
            state.watchlist = temp;
          } else {
            // add it
            state.watchlist.push(symbol);
          }
        }),
      setFilterPanelCollapsed: (value) =>
        set((state) => {
          state.isFilterPanelCollapsed = value;
        }),
      toggleChartFullscreen: () =>
        set((state) => {
          state.isChartFullscreen = !state.isChartFullscreen;
        }),
      togglePinnedColumn: (columnId) =>
        set((state) => {
          if (columnId === "symbol") {
            return;
          }

          if (state.pinnedColumns.includes(columnId)) {
            state.pinnedColumns = state.pinnedColumns.filter((item) => item !== columnId);
            return;
          }

          state.pinnedColumns.push(columnId);
        }),
      setMobilePane: (value) =>
        set((state) => {
          state.mobilePane = value;
        }),
      setActiveCell: (cell) =>
        set((state) => {
          state.activeCell = cell;
        }),
      setShortcutModalOpen: (value) =>
        set((state) => {
          state.isShortcutModalOpen = value;
        }),
      setMetrics: (metrics) =>
        set((state) => {
          state.metrics = metrics;
        }),
      setTheme: (theme) =>
        set((state) => {
          state.theme = theme;
        }),
    })),
    {
      name: "stock-screener-preferences",
      partialize: (state) => ({
        watchlist: state.watchlist,
        pinnedColumns: state.pinnedColumns,
        sortConfig: state.sortConfig,
        theme: state.theme,
      }),
    },
  ),
);
