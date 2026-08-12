import { FILTER_DEFINITIONS, INDEX_MEMBERSHIPS, MARKET_CAP_CATEGORIES, SECTOR_INDUSTRY_MAP } from "@/lib/market-constants";
import { calculateTechnicalSnapshot } from "@/lib/indicators";
import { chance, createSeededRandom, gaussianRandom, pickOne, randomInt, randomRange } from "@/lib/random";
import { clamp, formatDate, round } from "@/lib/utils";
import type {
  ActiveFilter,
  Candle,
  FilterPreset,
  IndexMembership,
  IndexSnapshot,
  MarketCapCategory,
  SectorName,
  SectorTreeNode,
  Stock,
  StockFundamentals,
} from "@/types/market";

const STOCK_COUNT = 5200;
const DEFAULT_HISTORY_DAYS = 1260;

const COMPANY_PREFIXES = [
  "Aster",
  "Blue",
  "Capital",
  "Dyna",
  "Equinox",
  "Future",
  "Global",
  "Horizon",
  "Indus",
  "Jupiter",
  "Kinetic",
  "Lotus",
  "Matrix",
  "Nova",
  "Orbit",
  "Prime",
  "Quantum",
  "Radiant",
  "Summit",
  "Titan",
  "Unity",
  "Vertex",
  "Wave",
  "Zenith",
];

const COMPANY_SUFFIXES = [
  "Systems",
  "Industries",
  "Ventures",
  "Motors",
  "Finance",
  "Lifecare",
  "Foods",
  "Networks",
  "Energy",
  "Developers",
  "Infra",
  "Metals",
];

const BASE_PRESETS: FilterPreset[] = [
  {
    id: "preset-value-stocks",
    name: "Value Stocks",
    description: "Low valuation with healthy profitability and dividend support.",
    createdAt: "2026-08-12",
    filters: [
      { id: "value-pe", field: "peRatio", label: "P/E Ratio", category: "Fundamentals", controlType: "range", operator: "between", value: [null, 15] },
      { id: "value-roe", field: "roe", label: "ROE", category: "Fundamentals", controlType: "range", operator: "between", value: [15, null] },
      { id: "value-de", field: "debtToEquity", label: "Debt / Equity", category: "Fundamentals", controlType: "range", operator: "between", value: [null, 0.5] },
      { id: "value-div", field: "dividendYield", label: "Dividend Yield", category: "Fundamentals", controlType: "range", operator: "between", value: [2, null] },
    ],
  },
  {
    id: "preset-growth-momentum",
    name: "Growth Momentum",
    description: "Fast growers with constructive momentum.",
    createdAt: "2026-08-12",
    filters: [
      { id: "growth-rev", field: "revenueGrowth", label: "Revenue Growth", category: "Fundamentals", controlType: "range", operator: "between", value: [20, null] },
      { id: "growth-profit", field: "profitGrowth", label: "Profit Growth", category: "Fundamentals", controlType: "range", operator: "between", value: [20, null] },
      { id: "growth-rsi", field: "rsi14", label: "RSI (14)", category: "Technical", controlType: "range", operator: "between", value: [40, 70] },
      { id: "growth-sma", field: "priceVsSma50", label: "Price vs SMA 50", category: "Technical", controlType: "single", operator: "eq", value: "Above" },
    ],
  },
  {
    id: "preset-large-cap-quality",
    name: "Large Cap Quality",
    description: "Large caps with quality and promoter skin in the game.",
    createdAt: "2026-08-12",
    filters: [
      { id: "lcq-cap", field: "marketCapCr", label: "Market Capitalisation", category: "Fundamentals", controlType: "range", operator: "between", value: [20000, null] },
      { id: "lcq-roce", field: "roce", label: "ROCE", category: "Fundamentals", controlType: "range", operator: "between", value: [15, null] },
      { id: "lcq-ph", field: "promoterHolding", label: "Promoter Holding", category: "Fundamentals", controlType: "range", operator: "between", value: [50, null] },
    ],
  },
  {
    id: "preset-technical-breakout",
    name: "Technical Breakout",
    description: "Momentum names with breakout style setup.",
    createdAt: "2026-08-12",
    filters: [
      { id: "tb-sma", field: "priceVsSma200", label: "Price vs SMA 200", category: "Technical", controlType: "single", operator: "eq", value: "Above" },
      { id: "tb-rsi", field: "rsi14", label: "RSI (14)", category: "Technical", controlType: "range", operator: "between", value: [50, 70] },
      { id: "tb-vol", field: "volumeVs20dAverage", label: "Volume vs 20D Average", category: "Technical", controlType: "single", operator: "eq", value: "2x Above" },
      { id: "tb-bb", field: "bollingerBandPosition", label: "Bollinger Band Position", category: "Technical", controlType: "single", operator: "eq", value: "Within Bands" },
    ],
  },
];

let stockUniverseCache: Stock[] | null = null;
let presetCache = [...BASE_PRESETS];

function makeCompanyName(sector: SectorName, industry: string, index: number) {
  const prefix = COMPANY_PREFIXES[index % COMPANY_PREFIXES.length]!;
  const suffix = COMPANY_SUFFIXES[index % COMPANY_SUFFIXES.length]!;
  return `${prefix} ${industry.split(" ")[0]} ${suffix}`;
}

function makeSymbol(sector: SectorName, companyName: string, index: number) {
  const compactSector = sector.slice(0, 2).toUpperCase();
  const compactName = companyName
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return `${compactSector}${compactName}${String(index + 1).padStart(4, "0")}`;
}

function chooseMarketCapCategory(random: () => number): MarketCapCategory {
  const value = random();

  if (value < 0.18) {
    return "Large Cap";
  }

  if (value < 0.44) {
    return "Mid Cap";
  }

  if (value < 0.78) {
    return "Small Cap";
  }

  return "Micro Cap";
}

function marketCapRange(category: MarketCapCategory) {
  switch (category) {
    case "Large Cap":
      return [20000, 500000] as const;
    case "Mid Cap":
      return [5000, 19999] as const;
    case "Small Cap":
      return [500, 4999] as const;
    case "Micro Cap":
      return [20, 499] as const;
  }
}

function assignIndices(category: MarketCapCategory, random: () => number) {
  const memberships = new Set<IndexMembership>();

  if (category === "Large Cap") {
    memberships.add(chance(random, 0.45) ? "NIFTY 50" : "NIFTY Next 50");
    if (chance(random, 0.2)) {
      memberships.add("BSE Sensex");
    }
  } else if (category === "Mid Cap") {
    memberships.add("NIFTY Midcap 100");
  } else {
    memberships.add("NIFTY Smallcap 250");
  }

  return [...memberships];
}

function generateHistorySeed(symbol: string, basePrice: number, sector: SectorName, averageVolume20d: number) {
  const random = createSeededRandom(symbol);
  const dates: Candle[] = [];
  const volatilityMap: Record<SectorName, number> = {
    IT: 0.023,
    Banking: 0.019,
    Pharma: 0.021,
    Auto: 0.018,
    FMCG: 0.014,
    Metal: 0.028,
    Energy: 0.024,
    Realty: 0.026,
    Telecom: 0.017,
    Infrastructure: 0.022,
    Media: 0.03,
    Others: 0.02,
  };
  let close = basePrice * randomRange(random, 0.62, 0.95);
  const today = new Date("2026-08-12T00:00:00.000Z");
  let cursor = new Date(today);

  while (dates.length < DEFAULT_HISTORY_DAYS) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);

    const weekday = cursor.getUTCDay();
    if (weekday === 0 || weekday === 6) {
      continue;
    }

    const dayOfCycle = dates.length % 252;
    const marketPulse = dayOfCycle < 20 || dayOfCycle > 230 ? 1.25 : 0.85;
    const drift = 0.0002 + gaussianRandom(random) * 0.0001;
    const volatility = volatilityMap[sector] * marketPulse;
    const delta = drift + gaussianRandom(random) * volatility;
    const open = close;
    close = Math.max(8, open * (1 + delta));
    const spread = Math.abs(delta) * open * randomRange(random, 0.8, 1.6);
    const high = Math.max(open, close) + spread;
    const low = Math.max(1, Math.min(open, close) - spread * randomRange(random, 0.6, 1.1));
    const volume = Math.max(5000, averageVolume20d * randomRange(random, 0.65, 1.45));

    dates.push({
      time: formatDate(new Date(cursor)),
      open: round(open, 2),
      high: round(high, 2),
      low: round(low, 2),
      close: round(close, 2),
      volume: Math.round(volume),
    });
  }

  dates.reverse();
  const lastClose = dates[dates.length - 1]!.close;
  const multiplier = basePrice / lastClose;

  return dates.map((candle) => ({
    time: candle.time,
    open: round(candle.open * multiplier, 2),
    high: round(candle.high * multiplier, 2),
    low: round(candle.low * multiplier, 2),
    close: round(candle.close * multiplier, 2),
    volume: candle.volume,
  }));
}

function buildStock(index: number): Stock {
  const random = createSeededRandom(`stock-${index}`);
  const sectors = Object.keys(SECTOR_INDUSTRY_MAP) as SectorName[];
  const sector = pickOne(random, sectors);
  const industry = pickOne(random, SECTOR_INDUSTRY_MAP[sector]);
  const companyName = makeCompanyName(sector, industry, index);
  const symbol = makeSymbol(sector, companyName, index);
  const marketCapCategory = chooseMarketCapCategory(random);
  const [capMin, capMax] = marketCapRange(marketCapCategory);
  const marketCapCr = round(randomRange(random, capMin, capMax), 2);
  const lastPrice = round(randomRange(random, 24, marketCapCategory === "Large Cap" ? 5600 : 2200), 2);
  const previousClose = round(lastPrice * randomRange(random, 0.94, 1.06), 2);
  const dayChangePercent = round(((lastPrice - previousClose) / previousClose) * 100, 2);
  const averageVolume20d = randomInt(random, 75000, 45000000);
  const volumeRatio = randomRange(random, 0.55, 3.4);
  const volume = Math.round(averageVolume20d * volumeRatio);
  const history = generateHistorySeed(symbol, lastPrice, sector, averageVolume20d);
  const technical = calculateTechnicalSnapshot(history);
  const week52High = round(lastPrice * randomRange(random, 1.02, 1.42), 2);
  const week52Low = round(lastPrice * randomRange(random, 0.52, 0.98), 2);

  return {
    id: index + 1,
    symbol,
    companyName,
    sector,
    industry,
    marketCapCategory,
    indexMembership: assignIndices(marketCapCategory, random),
    marketCapCr,
    lastPrice,
    previousClose,
    dayChangePercent,
    peRatio: round(randomRange(random, -30, 85), 2),
    pbRatio: round(randomRange(random, 0.3, 18), 2),
    dividendYield: round(randomRange(random, 0, 9), 2),
    eps: round(randomRange(random, -40, 420), 2),
    roe: round(randomRange(random, -10, 38), 2),
    roce: round(randomRange(random, -8, 42), 2),
    debtToEquity: round(randomRange(random, 0, 2.8), 2),
    currentRatio: round(randomRange(random, 0.4, 6.2), 2),
    promoterHolding: round(randomRange(random, 18, 85), 2),
    revenueGrowth: round(randomRange(random, -25, 68), 2),
    profitGrowth: round(randomRange(random, -35, 120), 2),
    week52High,
    week52Low,
    week52HighProximity: round((lastPrice / week52High) * 100, 2),
    week52LowProximity: round((week52Low / lastPrice) * 100, 2),
    averageVolume20d,
    volume,
    beta: round(randomRange(random, -0.2, 2.6), 2),
    atr: technical.atr,
    rsi14: technical.rsi14,
    sma50: technical.sma50,
    sma200: technical.sma200,
    ema12: technical.ema12,
    ema26: technical.ema26,
    bollingerUpper: technical.bollingerUpper,
    bollingerMiddle: technical.bollingerMiddle,
    bollingerLower: technical.bollingerLower,
    macdSignal: technical.macdSignal,
    priceVsSma50: technical.priceVsSma50,
    priceVsSma200: technical.priceVsSma200,
    bollingerBandPosition: technical.bollingerBandPosition,
    volumeVs20dAverage:
      volumeRatio >= 3
        ? "3x Above"
        : volumeRatio >= 2
          ? "2x Above"
          : volumeRatio >= 1
            ? "Above Average"
            : "Below Average",
    recentlyUpdated: false,
  };
}

export function getStockUniverse() {
  if (!stockUniverseCache) {
    stockUniverseCache = Array.from({ length: STOCK_COUNT }, (_, index) => buildStock(index));
  }

  return stockUniverseCache;
}

export function getStockBySymbol(symbol: string) {
  return getStockUniverse().find((stock) => stock.symbol === symbol) ?? null;
}

export function getStockHistory(symbol: string, days = DEFAULT_HISTORY_DAYS) {
  const stock = getStockBySymbol(symbol);

  if (!stock) {
    return null;
  }

  return generateHistorySeed(stock.symbol, stock.lastPrice, stock.sector, stock.averageVolume20d).slice(-days);
}

export function getStockFundamentals(symbol: string): StockFundamentals | null {
  const stock = getStockBySymbol(symbol);

  if (!stock) {
    return null;
  }

  const revenueCr = round(stock.marketCapCr * randomRange(createSeededRandom(`fund-${symbol}`), 0.18, 0.95), 2);
  const ebitdaCr = round(revenueCr * randomRange(createSeededRandom(`ebitda-${symbol}`), 0.08, 0.31), 2);
  const netProfitCr = round(ebitdaCr * randomRange(createSeededRandom(`np-${symbol}`), 0.4, 0.82), 2);

  return {
    symbol: stock.symbol,
    companyName: stock.companyName,
    ratios: {
      marketCapCr: stock.marketCapCr,
      peRatio: stock.peRatio,
      pbRatio: stock.pbRatio,
      dividendYield: stock.dividendYield,
      eps: stock.eps,
      roe: stock.roe,
      roce: stock.roce,
      debtToEquity: stock.debtToEquity,
      currentRatio: stock.currentRatio,
      promoterHolding: stock.promoterHolding,
      revenueGrowth: stock.revenueGrowth,
      profitGrowth: stock.profitGrowth,
      beta: stock.beta,
    },
    balanceSheet: {
      assetsCr: round(stock.marketCapCr * randomRange(createSeededRandom(`asset-${symbol}`), 0.3, 1.4), 2),
      liabilitiesCr: round(stock.marketCapCr * randomRange(createSeededRandom(`liab-${symbol}`), 0.12, 0.65), 2),
      cashCr: round(stock.marketCapCr * randomRange(createSeededRandom(`cash-${symbol}`), 0.03, 0.22), 2),
      debtCr: round(stock.marketCapCr * stock.debtToEquity * randomRange(createSeededRandom(`debt-${symbol}`), 0.08, 0.32), 2),
    },
    profitAndLoss: {
      revenueCr,
      ebitdaCr,
      netProfitCr,
      eps: stock.eps,
    },
  };
}

export function getSectorTree(): SectorTreeNode[] {
  return (Object.entries(SECTOR_INDUSTRY_MAP) as Array<[SectorName, string[]]>).map(
    ([sector, industries]) => ({
      sector,
      industries,
    }),
  );
}

export function getIndexSnapshots(): IndexSnapshot[] {
  const universe = getStockUniverse();

  return INDEX_MEMBERSHIPS.map((name) => {
    const constituents = universe
      .filter((stock) => stock.indexMembership.includes(name))
      .slice(0, 50)
      .map((stock) => stock.symbol);

    return {
      name,
      constituentCount: universe.filter((stock) => stock.indexMembership.includes(name)).length,
      constituents,
    };
  });
}

export function getFilterPresets() {
  return presetCache;
}

export function saveFilterPreset(input: Pick<FilterPreset, "name" | "description" | "filters">) {
  const preset: FilterPreset = {
    id: `preset-${Date.now()}`,
    name: input.name,
    description: input.description,
    filters: input.filters,
    createdAt: "2026-08-12",
  };

  presetCache = [...presetCache, preset];
  return preset;
}

export function getFilterDefinitions() {
  return FILTER_DEFINITIONS;
}

export function mergeLivePrice(stock: Stock, price: number, volume: number, updatedAt: number): Stock {
  const previousClose = stock.previousClose;
  const dayChangePercent = round(((price - previousClose) / previousClose) * 100, 2);

  return {
    ...stock,
    lastPrice: round(price, 2),
    volume,
    dayChangePercent,
    recentlyUpdated: Date.now() - updatedAt < 15000,
  };
}
