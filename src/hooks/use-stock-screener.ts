"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchIndices, fetchPresets, fetchSectors, fetchStocks } from "@/lib/api";
import { filterStocks } from "@/lib/filter-engine";
import { loadPresetsFromCache, loadStocksFromCache, savePresetsToCache, saveStocksToCache } from "@/lib/indexed-db";
import { mergeLivePrice } from "@/lib/mock-data";
import { useRealtimeUpdates } from "@/hooks/use-realtime-updates";
import { useStockStore } from "@/stores/stock-store";
import type { FilterPreset, Stock } from "@/types/market";

function applySearch(stocks: Stock[], searchTerm: string) {
  const query = searchTerm.trim().toLowerCase();

  if (!query) {
    return stocks;
  }

  return stocks.filter((stock) =>
    [stock.symbol, stock.companyName, stock.sector, stock.industry]
      .join(" ")
      .toLowerCase()
      .includes(query),
  );
}

export function useStockScreener() {
  const [cachedStocks, setCachedStocks] = useState<Stock[]>([]);
  const [cachedPresets, setCachedPresets] = useState<FilterPreset[]>([]);
  const activeFilters = useStockStore((state) => state.activeFilters);
  const searchTerm = useStockStore((state) => state.searchTerm);
  const sortConfig = useStockStore((state) => state.sortConfig);
  const watchlist = useStockStore((state) => state.watchlist);
  const livePrices = useStockStore((state) => state.livePrices);
  const setMetrics = useStockStore((state) => state.setMetrics);
  const deferredFilters = useDeferredValue(activeFilters);
  const deferredSearchTerm = useDeferredValue(searchTerm);

  const stocksQuery = useQuery({
    queryKey: ["stocks"],
    queryFn: fetchStocks,
    staleTime: 30000,
    gcTime: 300000,
  });

  const presetsQuery = useQuery({
    queryKey: ["presets"],
    queryFn: fetchPresets,
    staleTime: 30000,
    gcTime: 300000,
  });

  const sectorsQuery = useQuery({
    queryKey: ["sectors"],
    queryFn: fetchSectors,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const indicesQuery = useQuery({
    queryKey: ["indices"],
    queryFn: fetchIndices,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  useRealtimeUpdates(Boolean(stocksQuery.data?.length || cachedStocks.length));

  useEffect(() => {
    loadStocksFromCache().then((stocks) => {
      if (stocks) {
        setCachedStocks(stocks);
      }
    });

    loadPresetsFromCache().then((presets) => {
      if (presets) {
        setCachedPresets(presets);
      }
    });
  }, []);

  useEffect(() => {
    if (stocksQuery.data) {
      setCachedStocks(stocksQuery.data);
      void saveStocksToCache(stocksQuery.data);
    }
  }, [stocksQuery.data]);

  useEffect(() => {
    if (presetsQuery.data) {
      setCachedPresets(presetsQuery.data);
      void savePresetsToCache(presetsQuery.data);
    }
  }, [presetsQuery.data]);

  const baseStocks = stocksQuery.data ?? cachedStocks;

  const mergedStocks = useMemo(() => {
    if (baseStocks.length === 0) {
      return [];
    }

    return baseStocks.map((stock) => {
      const live = livePrices[stock.symbol];
      if (!live) {
        return stock;
      }

      return mergeLivePrice(stock, live.price, live.volume, live.updatedAt);
    });
  }, [baseStocks, livePrices]);

  const searchedStocks = useMemo(
    () => applySearch(mergedStocks, deferredSearchTerm),
    [deferredSearchTerm, mergedStocks],
  );

  const filtered = useMemo(() => {
    const result = filterStocks(searchedStocks, deferredFilters, sortConfig, {
      watchlist: new Set(watchlist),
    });
    setMetrics(result.metrics);
    return result;
  }, [deferredFilters, searchedStocks, setMetrics, sortConfig, watchlist]);

  return {
    stocks: baseStocks,
    rows: filtered.rows,
    metrics: filtered.metrics,
    totalCount: baseStocks.length,
    visibleCount: filtered.rows.length,
    presets: presetsQuery.data ?? cachedPresets,
    sectors: sectorsQuery.data ?? [],
    indices: indicesQuery.data ?? [],
    isLoading: stocksQuery.isLoading,
    isError: stocksQuery.isError,
  };
}
