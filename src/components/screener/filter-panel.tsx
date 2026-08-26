"use client";

import { FILTER_DEFINITIONS } from "@/lib/market-constants";
import { cn } from "@/lib/utils";
import { useStockStore } from "@/stores/stock-store";
import type { ActiveFilter, FilterDefinition, FilterValue } from "@/types/market";

function makeFilter(definition: FilterDefinition, value: FilterValue, operator?: ActiveFilter["operator"]): ActiveFilter {
  return {
    id: definition.field,
    field: definition.field,
    label: definition.label,
    category: definition.category,
    controlType: definition.controlType,
    operator:
      operator ??
      (definition.controlType === "range"
        ? "between"
        : definition.controlType === "multi"
          ? "in"
          : definition.controlType === "boolean"
            ? "bool"
            : "eq"),
    value,
  };
}

function RangeFilter({ definition, activeFilter }: { definition: FilterDefinition; activeFilter?: ActiveFilter }) {
  const upsertFilter = useStockStore((state) => state.upsertFilter);
  const removeFilter = useStockStore((state) => state.removeFilter);
  const value = (activeFilter?.value as [number | null, number | null] | undefined) ?? [null, null];

  const setPart = (index: 0 | 1, nextValue: string) => {
    const parsed = nextValue === "" ? null : Number(nextValue);
    const updated: [number | null, number | null] = [...value] as [number | null, number | null];
    updated[index] = parsed;

    if (updated[0] === null && updated[1] === null) {
      removeFilter(definition.field);
      return;
    }

    upsertFilter(makeFilter(definition, updated));
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{definition.label}</label>
      <div className="grid grid-cols-2 gap-2">
        <input
          aria-label={`${definition.label} minimum`}
          type="number"
          min={definition.min}
          max={definition.max}
          value={value[0] ?? ""}
          placeholder="Min"
          className="rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm dark:bg-slate-900/50 dark:text-slate-50"
          onChange={(event) => setPart(0, event.target.value)}
        />
        <input
          aria-label={`${definition.label} maximum`}
          type="number"
          min={definition.min}
          max={definition.max}
          value={value[1] ?? ""}
          placeholder="Max"
          className="rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm dark:bg-slate-900/50 dark:text-slate-50"
          onChange={(event) => setPart(1, event.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input
          aria-label={`${definition.label} minimum slider`}
          type="range"
          min={definition.min}
          max={definition.max}
          value={value[0] ?? definition.min ?? 0}
          onChange={(event) => setPart(0, event.target.value)}
        />
        <input
          aria-label={`${definition.label} maximum slider`}
          type="range"
          min={definition.min}
          max={definition.max}
          value={value[1] ?? definition.max ?? 0}
          onChange={(event) => setPart(1, event.target.value)}
        />
      </div>
    </div>
  );
}

function MultiSelectFilter({
  definition,
  activeFilter,
}: {
  definition: FilterDefinition;
  activeFilter?: ActiveFilter;
}) {
  const upsertFilter = useStockStore((state) => state.upsertFilter);
  const removeFilter = useStockStore((state) => state.removeFilter);
  const selected = new Set((activeFilter?.value as string[] | undefined) ?? []);

  const toggle = (value: string) => {
    if (selected.has(value)) {
      selected.delete(value);
    } else {
      selected.add(value);
    }

    const next = [...selected];

    if (next.length === 0) {
      removeFilter(definition.field);
      return;
    }

    upsertFilter(makeFilter(definition, next));
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{definition.label}</label>
      <div className="max-h-40 space-y-2 overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
        {definition.options?.map((option) => (
          <label key={option} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={selected.has(option)}
              onChange={() => toggle(option)}
            />
            {option}
          </label>
        ))}
      </div>
    </div>
  );
}

function SingleSelectFilter({
  definition,
  activeFilter,
}: {
  definition: FilterDefinition;
  activeFilter?: ActiveFilter;
}) {
  const upsertFilter = useStockStore((state) => state.upsertFilter);
  const removeFilter = useStockStore((state) => state.removeFilter);
  const selected = (activeFilter?.value as string | undefined) ?? "";

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{definition.label}</label>
      <div className="grid gap-2">
        {definition.options?.map((option) => (
          <label
            key={option}
            className={cn(
              "rounded-2xl border px-3 py-2 text-sm transition-colors",
              selected === option
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400",
            )}
          >
            <input
              className="sr-only"
              type="radio"
              name={definition.field}
              checked={selected === option}
              onChange={() => upsertFilter(makeFilter(definition, option))}
            />
            {option}
          </label>
        ))}
      </div>
      {selected ? (
        <button
          type="button"
          className="text-sm text-slate-500 dark:text-slate-400 underline underline-offset-4"
          onClick={() => removeFilter(definition.field)}
        >
          Clear
        </button>
      ) : null}
    </div>
  );
}

function BooleanFilter({
  definition,
  activeFilter,
}: {
  definition: FilterDefinition;
  activeFilter?: ActiveFilter;
}) {
  const upsertFilter = useStockStore((state) => state.upsertFilter);
  const removeFilter = useStockStore((state) => state.removeFilter);
  const checked = Boolean(activeFilter?.value);

  return (
    <label className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-slate-800 px-3 py-3 text-sm text-slate-700 dark:text-slate-300">
      <span>{definition.label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => {
          if (!event.target.checked) {
            removeFilter(definition.field);
            return;
          }

          upsertFilter(makeFilter(definition, true));
        }}
      />
    </label>
  );
}

function ActiveFilterChip({ filter }: { filter: ActiveFilter }) {
  const removeFilter = useStockStore((state) => state.removeFilter);

  return (
    <button
      type="button"
      className="rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1 text-xs text-slate-700 dark:text-slate-300"
      onClick={() => removeFilter(filter.id)}
    >
      {filter.label} ×
    </button>
  );
}

export function FilterPanel({
  totalCount,
  visibleCount,
  presets,
}: {
  totalCount: number;
  visibleCount: number;
  presets: Array<{ id: string; name: string; filters: ActiveFilter[] }>;
}) {
  const activeFilters = useStockStore((state) => state.activeFilters);
  const searchTerm = useStockStore((state) => state.searchTerm);
  const setSearchTerm = useStockStore((state) => state.setSearchTerm);
  const clearAllFilters = useStockStore((state) => state.clearAllFilters);
  const setFilters = useStockStore((state) => state.setFilters);
  const isFilterPanelCollapsed = useStockStore((state) => state.isFilterPanelCollapsed);
  const definitionsByField = new Map(FILTER_DEFINITIONS.map((definition) => [definition.field, definition]));
  const categories = ["Fundamentals", "Market Data", "Classification", "Technical", "Custom"] as const;

  return (
    <aside
      id="filter-panel"
      tabIndex={0}
      className={cn(
        "rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm transition-all duration-300",
        isFilterPanelCollapsed ? "w-full lg:w-24" : "w-full lg:w-80",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className={cn(isFilterPanelCollapsed && "lg:hidden")}>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Filters</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing {visibleCount.toLocaleString("en-IN")} of {totalCount.toLocaleString("en-IN")} stocks
          </p>
        </div>
        <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
          {activeFilters.length}
        </span>
      </div>

      {isFilterPanelCollapsed ? (
        <div className="mt-6 hidden gap-3 lg:grid">
          {categories.map((category) => (
            <div key={category} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-2 py-4 text-center text-xs text-slate-600 dark:text-slate-400">
              {category.slice(0, 3)}
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-4 space-y-3">
            <input
              aria-label="Search stocks"
              type="search"
              value={searchTerm}
              placeholder="Search symbol, company, sector..."
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm dark:bg-slate-900/50 dark:text-slate-50"
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              {activeFilters.map((filter) => (
                <ActiveFilterChip key={filter.id} filter={filter} />
              ))}
            </div>
            <button
              type="button"
              className="rounded-full border border-slate-200 dark:border-slate-800 px-3 py-1 text-sm text-slate-600 dark:text-slate-400"
              onClick={clearAllFilters}
            >
              Clear All Filters
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {categories.map((category, index) => (
              <details key={category} open={index < 2} className="rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
                <summary className="cursor-pointer list-none text-sm font-semibold text-slate-900 dark:text-slate-50">
                  {category}
                </summary>
                <div className="mt-4 space-y-5">
                  {FILTER_DEFINITIONS.filter((definition) => definition.category === category).map((definition) => {
                    const activeFilter = activeFilters.find((filter) => filter.id === definition.field);
                    const resolved = definitionsByField.get(definition.field);

                    if (!resolved) {
                      return null;
                    }

                    if (definition.controlType === "range") {
                      return (
                        <RangeFilter
                          key={definition.field}
                          definition={definition}
                          activeFilter={activeFilter}
                        />
                      );
                    }

                    if (definition.controlType === "multi") {
                      return (
                        <MultiSelectFilter
                          key={definition.field}
                          definition={definition}
                          activeFilter={activeFilter}
                        />
                      );
                    }

                    if (definition.controlType === "single") {
                      return (
                        <SingleSelectFilter
                          key={definition.field}
                          definition={definition}
                          activeFilter={activeFilter}
                        />
                      );
                    }

                    return (
                      <BooleanFilter
                        key={definition.field}
                        definition={definition}
                        activeFilter={activeFilter}
                      />
                    );
                  })}
                </div>
              </details>
            ))}
          </div>
        </>
      )}
    </aside>
  );
}
