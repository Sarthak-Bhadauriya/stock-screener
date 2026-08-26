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

// this function checks if the filter is empty and creates predicates
// we don't need selectivity anymore because it's too complex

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

  // if it's a multiple select dropdown
  if (filter.operator === "in" && isStringList(filter.value)) {
    let mySelectedArray = filter.value;
    return (stock) => {
      let rawData = stock[filter.field];

      if (Array.isArray(rawData)) {
        // loop and check
        for (let i = 0; i < rawData.length; i++) {
            if (mySelectedArray.includes(String(rawData[i]))) {
                return true;
            }
        }
        return false;
      }

      return mySelectedArray.includes(String(rawData));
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
      selectivity: 1, // just hardcode 1, we are not using this
    });

    groups.set(groupId, group);
  });

  return [...groups.values()].map((group) => ({
    ...group,
    predicates: group.predicates, // removed sorting to make it simple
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
  // calculate time taken
  let t1 = performance.now();
  let groups = normaliseFilters(filters);
  let t2 = performance.now();
  
  // do filtering
  let filtered = [];
  if (groups.length === 0) {
      filtered = stocks;
  } else {
      filtered = stocks.filter((stock) => matchesGroups(stock, groups, context));
  }
  
  let timeForFilter = round(performance.now() - t2, 2);
  
  // do sorting
  let { sorted, elapsedMs: timeForSort } = sortStocks(filtered, sortConfig);
  let totalTimeTaken = round(performance.now() - t1, 2);

  let metrics: ScreenerMetrics = {
    filterTimeMs: timeForFilter,
    sortTimeMs: timeForSort,
    totalTimeMs: totalTimeTaken,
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
