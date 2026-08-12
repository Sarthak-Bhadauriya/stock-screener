import type {
  FilterDefinition,
  IndicatorVisibility,
  IndexMembership,
  MarketCapCategory,
  SectorName,
  TimeframeKey,
} from "@/types/market";

export const SECTOR_INDUSTRY_MAP: Record<SectorName, string[]> = {
  IT: ["Software", "IT Services", "Cloud Platforms", "Cybersecurity"],
  Banking: ["Private Banks", "PSU Banks", "NBFC", "Fintech Lending"],
  Pharma: ["Formulations", "Bulk Drugs", "Biotech", "Hospitals"],
  Auto: ["Passenger Vehicles", "Auto Ancillaries", "EV Components", "Tyres"],
  FMCG: ["Packaged Foods", "Personal Care", "Beverages", "Household Products"],
  Metal: ["Steel", "Aluminium", "Mining", "Specialty Metals"],
  Energy: ["Oil & Gas", "Power Generation", "Renewables", "Refining"],
  Realty: ["Residential", "Commercial", "REIT Services", "Building Materials"],
  Telecom: ["Wireless", "Broadband", "Tower Infra", "Enterprise Network"],
  Infrastructure: ["Capital Goods", "Engineering", "Ports", "Logistics"],
  Media: ["Broadcasting", "Digital Media", "Advertising", "Gaming"],
  Others: ["Textiles", "Chemicals", "Education", "Consumer Services"],
};

export const INDEX_MEMBERSHIPS: IndexMembership[] = [
  "NIFTY 50",
  "NIFTY Next 50",
  "NIFTY Midcap 100",
  "NIFTY Smallcap 250",
  "BSE Sensex",
];

export const MARKET_CAP_CATEGORIES: MarketCapCategory[] = [
  "Large Cap",
  "Mid Cap",
  "Small Cap",
  "Micro Cap",
];

export const TIMEFRAME_WINDOWS: Record<TimeframeKey, number> = {
  "1D": 1,
  "1W": 5,
  "1M": 22,
  "3M": 66,
  "1Y": 252,
  "5Y": 1260,
};

export const DEFAULT_INDICATOR_VISIBILITY: IndicatorVisibility = {
  sma: true,
  ema: true,
  bollinger: true,
  rsi: true,
  volumeProfile: true,
};

export const FILTER_DEFINITIONS: FilterDefinition[] = [
  { field: "marketCapCr", label: "Market Capitalisation", category: "Fundamentals", controlType: "range", min: 0, max: 5000000, unit: "Cr" },
  { field: "peRatio", label: "P/E Ratio", category: "Fundamentals", controlType: "range", min: -100, max: 500 },
  { field: "pbRatio", label: "P/B Ratio", category: "Fundamentals", controlType: "range", min: 0, max: 100 },
  { field: "dividendYield", label: "Dividend Yield", category: "Fundamentals", controlType: "range", min: 0, max: 25, unit: "%" },
  { field: "eps", label: "EPS", category: "Fundamentals", controlType: "range", min: -500, max: 5000 },
  { field: "roe", label: "ROE", category: "Fundamentals", controlType: "range", min: -100, max: 200, unit: "%" },
  { field: "roce", label: "ROCE", category: "Fundamentals", controlType: "range", min: -100, max: 200, unit: "%" },
  { field: "debtToEquity", label: "Debt / Equity", category: "Fundamentals", controlType: "range", min: 0, max: 10 },
  { field: "currentRatio", label: "Current Ratio", category: "Fundamentals", controlType: "range", min: 0, max: 20 },
  { field: "promoterHolding", label: "Promoter Holding", category: "Fundamentals", controlType: "range", min: 0, max: 100, unit: "%" },
  { field: "revenueGrowth", label: "Revenue Growth (YoY)", category: "Fundamentals", controlType: "range", min: -100, max: 500, unit: "%" },
  { field: "profitGrowth", label: "Profit Growth (YoY)", category: "Fundamentals", controlType: "range", min: -100, max: 1000, unit: "%" },
  { field: "lastPrice", label: "Last Traded Price", category: "Market Data", controlType: "range", min: 0, max: 500000, unit: "INR" },
  { field: "week52HighProximity", label: "52W High Proximity", category: "Market Data", controlType: "range", min: 0, max: 100, unit: "%" },
  { field: "week52LowProximity", label: "52W Low Proximity", category: "Market Data", controlType: "range", min: 0, max: 100, unit: "%" },
  { field: "averageVolume20d", label: "Average Volume (20D)", category: "Market Data", controlType: "range", min: 0, max: 100000000 },
  { field: "beta", label: "Beta", category: "Market Data", controlType: "range", min: -2, max: 5 },
  { field: "dayChangePercent", label: "Day Change", category: "Market Data", controlType: "range", min: -20, max: 20, unit: "%" },
  { field: "sector", label: "Sector", category: "Classification", controlType: "multi", options: Object.keys(SECTOR_INDUSTRY_MAP) },
  { field: "industry", label: "Industry", category: "Classification", controlType: "multi", options: Object.values(SECTOR_INDUSTRY_MAP).flat() },
  { field: "marketCapCategory", label: "Market Cap Category", category: "Classification", controlType: "multi", options: MARKET_CAP_CATEGORIES },
  { field: "indexMembership", label: "Index Membership", category: "Classification", controlType: "multi", options: INDEX_MEMBERSHIPS },
  { field: "rsi14", label: "RSI (14)", category: "Technical", controlType: "range", min: 0, max: 100 },
  { field: "macdSignal", label: "MACD Signal", category: "Technical", controlType: "single", options: ["Bullish Crossover", "Bearish Crossover", "Neutral"] },
  { field: "priceVsSma50", label: "Price vs SMA 50", category: "Technical", controlType: "single", options: ["Above", "Below"] },
  { field: "priceVsSma200", label: "Price vs SMA 200", category: "Technical", controlType: "single", options: ["Above", "Below"] },
  { field: "bollingerBandPosition", label: "Bollinger Band Position", category: "Technical", controlType: "single", options: ["Above Upper", "Within Bands", "Below Lower"] },
  { field: "atr", label: "Average True Range", category: "Technical", controlType: "range", min: 0, max: 500 },
  { field: "volumeVs20dAverage", label: "Volume vs 20D Average", category: "Technical", controlType: "single", options: ["Above Average", "Below Average", "2x Above", "3x Above"] },
  { field: "watchlistOnly", label: "Watchlist Only", category: "Custom", controlType: "boolean" },
  { field: "recentlyUpdated", label: "Recently Updated (WebSocket)", category: "Custom", controlType: "boolean" },
];
