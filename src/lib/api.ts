import type { Candle, FilterPreset, IndexSnapshot, SectorTreeNode, Stock, StockFundamentals } from "@/types/market";

async function requestJson<T>(input: RequestInfo | URL, init?: RequestInit) {
  const response = await fetch(input, init);

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export function fetchStocks() {
  return requestJson<Stock[]>("/api/stocks");
}

export function fetchStock(symbol: string) {
  return requestJson<Stock>(`/api/stocks/${symbol}`);
}

export function fetchStockHistory(symbol: string) {
  return requestJson<Candle[]>(`/api/stocks/${symbol}/history`);
}

export function fetchStockFundamentals(symbol: string) {
  return requestJson<StockFundamentals>(`/api/stocks/${symbol}/fundamentals`);
}

export function fetchPresets() {
  return requestJson<FilterPreset[]>("/api/filters/presets");
}

export function createPreset(payload: Pick<FilterPreset, "name" | "description" | "filters">) {
  return requestJson<FilterPreset>("/api/filters/presets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export function fetchSectors() {
  return requestJson<SectorTreeNode[]>("/api/sectors");
}

export function fetchIndices() {
  return requestJson<IndexSnapshot[]>("/api/indices");
}
