export type SectorName =
  | "IT"
  | "Banking"
  | "Pharma"
  | "Auto"
  | "FMCG"
  | "Metal"
  | "Energy"
  | "Realty"
  | "Telecom"
  | "Infrastructure"
  | "Media"
  | "Others";

export type IndexMembership =
  | "NIFTY 50"
  | "NIFTY Next 50"
  | "NIFTY Midcap 100"
  | "NIFTY Smallcap 250"
  | "BSE Sensex";

export type MarketCapCategory =
  | "Large Cap"
  | "Mid Cap"
  | "Small Cap"
  | "Micro Cap";

export type MacdSignal = "Bullish Crossover" | "Bearish Crossover" | "Neutral";

export type RelativePosition = "Above" | "Below";

export type BollingerPosition =
  | "Above Upper"
  | "Within Bands"
  | "Below Lower";

export type VolumeSignal =
  | "Above Average"
  | "Below Average"
  | "2x Above"
  | "3x Above";

export type ConnectionStatus =
  | "connected"
  | "connecting"
  | "reconnecting"
  | "disconnected";

export type TimeframeKey = "1D" | "1W" | "1M" | "3M" | "1Y" | "5Y";

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface VolumeProfileBucket {
  lower: number;
  upper: number;
  volume: number;
}

export interface Stock {
  id: number;
  symbol: string;
  companyName: string;
  sector: SectorName;
  industry: string;
  marketCapCategory: MarketCapCategory;
  indexMembership: IndexMembership[];
  marketCapCr: number;
  lastPrice: number;
  previousClose: number;
  dayChangePercent: number;
  peRatio: number;
  pbRatio: number;
  dividendYield: number;
  eps: number;
  roe: number;
  roce: number;
  debtToEquity: number;
  currentRatio: number;
  promoterHolding: number;
  revenueGrowth: number;
  profitGrowth: number;
  week52High: number;
  week52Low: number;
  week52HighProximity: number;
  week52LowProximity: number;
  averageVolume20d: number;
  volume: number;
  beta: number;
  atr: number;
  rsi14: number;
  sma50: number;
  sma200: number;
  ema12: number;
  ema26: number;
  bollingerUpper: number;
  bollingerMiddle: number;
  bollingerLower: number;
  macdSignal: MacdSignal;
  priceVsSma50: RelativePosition;
  priceVsSma200: RelativePosition;
  bollingerBandPosition: BollingerPosition;
  volumeVs20dAverage: VolumeSignal;
  recentlyUpdated: boolean;
}

export interface StockFundamentals {
  symbol: string;
  companyName: string;
  ratios: Pick<
    Stock,
    | "marketCapCr"
    | "peRatio"
    | "pbRatio"
    | "dividendYield"
    | "eps"
    | "roe"
    | "roce"
    | "debtToEquity"
    | "currentRatio"
    | "promoterHolding"
    | "revenueGrowth"
    | "profitGrowth"
    | "beta"
  >;
  balanceSheet: {
    assetsCr: number;
    liabilitiesCr: number;
    cashCr: number;
    debtCr: number;
  };
  profitAndLoss: {
    revenueCr: number;
    ebitdaCr: number;
    netProfitCr: number;
    eps: number;
  };
}

export interface SectorTreeNode {
  sector: SectorName;
  industries: string[];
}

export interface IndexSnapshot {
  name: IndexMembership;
  constituentCount: number;
  constituents: string[];
}

export interface LivePriceUpdate {
  symbol: string;
  price: number;
  previousPrice: number;
  dayChangePercent: number;
  volume: number;
  updatedAt: number;
}

export type FilterField =
  | "marketCapCr"
  | "peRatio"
  | "pbRatio"
  | "dividendYield"
  | "eps"
  | "roe"
  | "roce"
  | "debtToEquity"
  | "currentRatio"
  | "promoterHolding"
  | "revenueGrowth"
  | "profitGrowth"
  | "lastPrice"
  | "week52HighProximity"
  | "week52LowProximity"
  | "averageVolume20d"
  | "beta"
  | "dayChangePercent"
  | "sector"
  | "industry"
  | "marketCapCategory"
  | "indexMembership"
  | "rsi14"
  | "macdSignal"
  | "priceVsSma50"
  | "priceVsSma200"
  | "bollingerBandPosition"
  | "atr"
  | "volumeVs20dAverage"
  | "watchlistOnly"
  | "recentlyUpdated";

export type FilterControlType = "range" | "multi" | "single" | "boolean";

export type FilterOperator =
  | "between"
  | "in"
  | "eq"
  | "bool"
  | "lt"
  | "lte"
  | "gt"
  | "gte";

export interface FilterDefinition {
  field: FilterField;
  label: string;
  category: "Fundamentals" | "Market Data" | "Classification" | "Technical" | "Custom";
  controlType: FilterControlType;
  min?: number;
  max?: number;
  options?: string[];
  unit?: string;
}

export type FilterValue =
  | [number | null, number | null]
  | string[]
  | string
  | boolean;

export interface ActiveFilter {
  id: string;
  field: FilterField;
  label: string;
  category: FilterDefinition["category"];
  controlType: FilterControlType;
  operator: FilterOperator;
  value: FilterValue;
  combinator?: "and" | "or";
  groupId?: string;
}

export interface SortConfig {
  column: keyof Stock;
  direction: "asc" | "desc";
}

export interface FilterPreset {
  id: string;
  name: string;
  description: string;
  filters: ActiveFilter[];
  createdAt: string;
}

export interface ScreenerMetrics {
  filterTimeMs: number;
  sortTimeMs: number;
  totalTimeMs: number;
  totalRows: number;
  visibleRows: number;
}

export interface IndicatorVisibility {
  sma: boolean;
  ema: boolean;
  bollinger: boolean;
  rsi: boolean;
  volumeProfile: boolean;
}
