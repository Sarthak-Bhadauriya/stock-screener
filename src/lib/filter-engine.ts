import { round, stableCopy } from "@/lib/utils";
import type {
  ActiveFilter,
  FilterValue,
  ScreenerMetrics,
  SortConfig,
  Stock,
} from "@/types/market";

interface FilterContext {
  watchlist: Set<string>;
}

type Predicate = (stock: Stock, context: FilterContext) => boolean;

interface PredicateNode {
  filter: ActiveFilter;
  predicate: Predicate;
  selectivity: number;
}

interface FilterGroup {
  combinator: "and" | "or";
  predicates: PredicateNode[];
}

function isNumberRange(value: FilterValue): value is [number | null, number | null] {
  return Array.isArray(value) && value.length === 2;
}

function isStringList(value: FilterValue): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function getSelectivity(filter: ActiveFilter) {
  switch (filter.controlType) {
    case "boolean":
      return 95;
    case "single":
      return 80;
    case "range":
      return 90;
    case "multi":
      return 60;
    default:
      return 50;
  }
}

function createPredicate(filter: ActiveFilter): Predicate {
  if (filter.field === "watchlistOnly") {
    return (stock, context) => !filter.value || context.watchlist.has(stock.symbol);
  }

  if (filter.field === "recentlyUpdated") {
    return (stock) => !filter.value || stock.recentlyUpdated;
  }

  if (filter.operator === "between" && isNumberRange(filter.value)) {
    const [minimum, maximum] = filter.value;
    return (stock) => {
      const raw = stock[filter.field];

      if (typeof raw !== "number") {
        return false;
      }

      if (minimum !== null && raw < minimum) {
        return false;
      }

      if (maximum !== null && raw > maximum) {
        return false;
      }

      return true;
    };
  }

  if (filter.operator === "in" && isStringList(filter.value)) {
    const selected = new Set(filter.value);
    return (stock) => {
      const raw = stock[filter.field];

      if (Array.isArray(raw)) {
        return raw.some((value) => selected.has(String(value)));
      }

      return selected.has(String(raw));
    };
  }

  if (filter.operator === "eq" && typeof filter.value === "string") {
    return (stock) => String(stock[filter.field]) === filter.value;
  }

  if (filter.operator === "bool" && typeof filter.value === "boolean") {
    return (stock) => Boolean(stock[filter.field]) === filter.value;
  }

  if ((filter.operator === "gt" || filter.operator === "gte" || filter.operator === "lt" || filter.operator === "lte") && typeof filter.value === "string") {
    const numericValue = Number(filter.value);
    return (stock) => {
      const raw = stock[filter.field];
      if (typeof raw !== "number") {
        return false;
      }

      if (filter.operator === "gt") {
        return raw > numericValue;
      }

      if (filter.operator === "gte") {
        return raw >= numericValue;
      }

      if (filter.operator === "lt") {
        return raw < numericValue;
      }

      return raw <= numericValue;
    };
  }

  return () => true;
}

function normaliseFilters(filters: ActiveFilter[]) {
  const groups = new Map<string, FilterGroup>();

  filters.forEach((filter) => {
    const value = filter.value;
    const isEmptyRange = isNumberRange(value) && value[0] === null && value[1] === null;
    const isEmptyList = isStringList(value) && value.length === 0;
    const isEmptyString = typeof value === "string" && value.length === 0;
    const isFalseBoolean = filter.field !== "watchlistOnly" && filter.field !== "recentlyUpdated" && value === false;

    if (isEmptyRange || isEmptyList || isEmptyString || isFalseBoolean) {
      return;
    }

    const groupId = filter.groupId ?? `group:${filter.id}`;
    const group = groups.get(groupId) ?? {
      combinator: filter.combinator ?? "and",
      predicates: [],
    };

    group.predicates.push({
      filter,
      predicate: createPredicate(filter),
      selectivity: getSelectivity(filter),
    });

    groups.set(groupId, group);
  });

  return [...groups.values()].map((group) => ({
    ...group,
    predicates: [...group.predicates].sort((left, right) => right.selectivity - left.selectivity),
  }));
}

function matchesGroups(stock: Stock, groups: FilterGroup[], context: FilterContext) {
  for (const group of groups) {
    if (group.combinator === "or") {
      const matched = group.predicates.some(({ predicate }) => predicate(stock, context));

      if (!matched) {
        return false;
      }

      continue;
    }

    for (const { predicate } of group.predicates) {
      if (!predicate(stock, context)) {
        return false;
      }
    }
  }

  return true;
}

export function sortStocks(stocks: Stock[], sortConfig: SortConfig) {
  const start = performance.now();
  const sorted = stableCopy(stocks)
    .sort((left, right) => {
      const leftValue = left.value[sortConfig.column];
      const rightValue = right.value[sortConfig.column];

      if (leftValue === rightValue) {
        return left.index - right.index;
      }

      const direction = sortConfig.direction === "asc" ? 1 : -1;

      if (typeof leftValue === "number" && typeof rightValue === "number") {
        return (leftValue - rightValue) * direction;
      }

      return String(leftValue).localeCompare(String(rightValue), "en-IN") * direction;
    })
    .map((item) => item.value);

  return {
    sorted,
    elapsedMs: round(performance.now() - start, 2),
  };
}

export function filterStocks(
  stocks: Stock[],
  filters: ActiveFilter[],
  sortConfig: SortConfig,
  context: FilterContext,
) {
  const totalStart = performance.now();
  const groups = normaliseFilters(filters);
  const filterStart = performance.now();
  const filtered = groups.length === 0 ? stocks : stocks.filter((stock) => matchesGroups(stock, groups, context));
  const filterTimeMs = round(performance.now() - filterStart, 2);
  const { sorted, elapsedMs: sortTimeMs } = sortStocks(filtered, sortConfig);
  const totalTimeMs = round(performance.now() - totalStart, 2);

  const metrics: ScreenerMetrics = {
    filterTimeMs,
    sortTimeMs,
    totalTimeMs,
    totalRows: stocks.length,
    visibleRows: sorted.length,
  };

  return { rows: sorted, metrics };
}

export function buildOrFilterGroup(filters: ActiveFilter[]) {
  const groupId = `or-group-${Date.now()}`;
  return filters.map((filter) => ({
    ...filter,
    groupId,
    combinator: "or" as const,
  }));
}
