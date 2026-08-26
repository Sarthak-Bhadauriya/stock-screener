"use client";

import { useMemo, useRef, useState } from "react";
import {
  Cell,
  ColumnDef,
  Header,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ChangeCell, MarketCapCell, PriceCell, RSICell, SymbolCell, VolumeCell } from "@/components/screener/cells";
import { cn } from "@/lib/utils";
import { useStockStore } from "@/stores/stock-store";
import type { Stock } from "@/types/market";

const ROW_HEIGHT = 36;

function GridHeaderCell({
  header,
  onContextMenu,
  onSort,
  isSorted,
}: {
  header: Header<Stock, unknown>;
  onContextMenu: (event: React.MouseEvent, columnId: string) => void;
  onSort: (columnId: string) => void;
  isSorted: "asc" | "desc" | false;
}) {
  const column = header.column;
  const pinned = column.getIsPinned();
  const stickyStyles = pinned
    ? {
        position: "sticky" as const,
        left: `${column.getStart("left")}px`,
        zIndex: 20,
      }
    : {};

  return (
    <div
      role="columnheader"
      aria-colindex={header.index + 1}
      style={{
        width: header.getSize(),
        ...stickyStyles,
      }}
      className={cn(
        "flex h-11 items-center border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400",
        pinned && "bg-white dark:bg-slate-900",
        column.getIsLastColumn("left") && "shadow-[8px_0_18px_-18px_rgba(15,23,42,0.35)]",
      )}
      onContextMenu={(event) => onContextMenu(event, column.id)}
    >
      <button
        type="button"
        className="flex w-full items-center justify-between gap-2 text-left"
        onClick={() => onSort(column.id)}
      >
        {flexRender(header.column.columnDef.header, header.getContext())}
        <span>{isSorted === "asc" ? "↑" : isSorted === "desc" ? "↓" : ""}</span>
      </button>
    </div>
  );
}

function GridCell({
  cell,
  active,
  rowIndex,
  colIndex,
  onSelect,
}: {
  cell: Cell<Stock, unknown>;
  active: boolean;
  rowIndex: number;
  colIndex: number;
  onSelect: () => void;
}) {
  const column = cell.column;
  const pinned = column.getIsPinned();
  const stickyStyles = pinned
    ? {
        position: "sticky" as const,
        left: `${column.getStart("left")}px`,
        zIndex: 10,
      }
    : {};

  return (
    <div
      role="gridcell"
      aria-colindex={colIndex + 1}
      tabIndex={-1}
      data-row={rowIndex}
      data-col={column.id}
      style={{
        width: column.getSize(),
        height: ROW_HEIGHT,
        ...stickyStyles,
      }}
      className={cn(
        "flex items-center border-b border-slate-100 dark:border-slate-800/50 px-3 text-sm text-slate-700 dark:text-slate-300",
        pinned && "bg-white dark:bg-slate-900",
        column.getIsLastColumn("left") && "shadow-[8px_0_18px_-18px_rgba(15,23,42,0.35)]",
        active && "outline outline-2 outline-offset-[-2px] outline-slate-900",
      )}
      onClick={onSelect}
    >
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </div>
  );
}

export function DataGrid({
  rows,
}: {
  rows: Stock[];
}) {
  const sortConfig = useStockStore((state) => state.sortConfig);
  const setSortConfig = useStockStore((state) => state.setSortConfig);
  const selectedSymbol = useStockStore((state) => state.selectedSymbol);
  const setSelectedSymbol = useStockStore((state) => state.setSelectedSymbol);
  const pinnedColumns = useStockStore((state) => state.pinnedColumns);
  const togglePinnedColumn = useStockStore((state) => state.togglePinnedColumn);
  const activeCell = useStockStore((state) => state.activeCell);
  const setActiveCell = useStockStore((state) => state.setActiveCell);
  const toggleWatchlist = useStockStore((state) => state.toggleWatchlist);
  const setShortcutModalOpen = useStockStore((state) => state.setShortcutModalOpen);
  const parentRef = useRef<HTMLDivElement | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; columnId: string } | null>(null);

  const columns = useMemo<ColumnDef<Stock>[]>(
    () => [
      {
        id: "symbol",
        accessorKey: "symbol",
        header: "Symbol",
        size: 220,
        cell: ({ row }) => (
          <SymbolCell symbol={row.original.symbol} companyName={row.original.companyName} />
        ),
      },
      { id: "sector", accessorKey: "sector", header: "Sector", size: 120 },
      {
        id: "lastPrice",
        accessorKey: "lastPrice",
        header: "LTP",
        size: 140,
        cell: ({ getValue }) => <PriceCell value={getValue<number>()} />,
      },
      {
        id: "dayChangePercent",
        accessorKey: "dayChangePercent",
        header: "% Change",
        size: 124,
        cell: ({ getValue }) => <ChangeCell value={getValue<number>()} />,
      },
      {
        id: "volume",
        accessorKey: "volume",
        header: "Volume",
        size: 120,
        cell: ({ getValue }) => <VolumeCell value={getValue<number>()} />,
      },
      {
        id: "marketCapCr",
        accessorKey: "marketCapCr",
        header: "Market Cap",
        size: 150,
        cell: ({ getValue }) => <MarketCapCell value={getValue<number>()} />,
      },
      { id: "peRatio", accessorKey: "peRatio", header: "P/E", size: 100 },
      { id: "roe", accessorKey: "roe", header: "ROE %", size: 100 },
      { id: "roce", accessorKey: "roce", header: "ROCE %", size: 100 },
      {
        id: "rsi14",
        accessorKey: "rsi14",
        header: "RSI 14",
        size: 110,
        cell: ({ getValue }) => <RSICell value={getValue<number>()} />,
      },
      { id: "priceVsSma50", accessorKey: "priceVsSma50", header: "Price vs SMA 50", size: 140 },
      { id: "priceVsSma200", accessorKey: "priceVsSma200", header: "Price vs SMA 200", size: 150 },
      { id: "volumeVs20dAverage", accessorKey: "volumeVs20dAverage", header: "Volume vs 20D", size: 150 },
    ],
    [],
  );

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    enableColumnPinning: true,
    columnResizeMode: "onChange",
    state: {
      columnPinning: {
        left: pinnedColumns,
      },
    },
  });

  const tableRows = table.getRowModel().rows;
  const visibleColumns = table.getVisibleLeafColumns();

  const rowVirtualizer = useVirtualizer({
    count: tableRows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  const handleSort = (columnId: string) => {
    const direction =
      sortConfig.column === columnId
        ? sortConfig.direction === "asc"
          ? "desc"
          : "asc"
        : "desc";
    setSortConfig({
      column: columnId as keyof Stock,
      direction,
    });
  };

  const selectCell = (rowIndex: number, columnId: string) => {
    setActiveCell({ rowIndex, columnId });
  };

  const scrollToIndex = (rowIndex: number) => {
    rowVirtualizer.scrollToIndex(Math.max(0, Math.min(tableRows.length - 1, rowIndex)));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "?") {
      event.preventDefault();
      setShortcutModalOpen(true);
      return;
    }

    if (tableRows.length === 0) {
      return;
    }

    const currentRow = activeCell?.rowIndex ?? 0;
    const currentCol = visibleColumns.findIndex((column) => column.id === activeCell?.columnId);
    const resolvedCol = currentCol >= 0 ? currentCol : 0;
    const next = {
      rowIndex: currentRow,
      columnId: visibleColumns[resolvedCol]!.id,
    };

    switch (event.key) {
      case "ArrowDown":
        next.rowIndex = Math.min(tableRows.length - 1, currentRow + 1);
        break;
      case "ArrowUp":
        next.rowIndex = Math.max(0, currentRow - 1);
        break;
      case "ArrowRight":
        next.columnId = visibleColumns[Math.min(visibleColumns.length - 1, resolvedCol + 1)]!.id;
        break;
      case "ArrowLeft":
        next.columnId = visibleColumns[Math.max(0, resolvedCol - 1)]!.id;
        break;
      case "Home":
        next.rowIndex = 0;
        break;
      case "End":
        next.rowIndex = tableRows.length - 1;
        break;
      case "PageDown":
        next.rowIndex = Math.min(tableRows.length - 1, currentRow + 15);
        break;
      case "PageUp":
        next.rowIndex = Math.max(0, currentRow - 15);
        break;
      case "Enter": {
        event.preventDefault();
        const stock = tableRows[currentRow]?.original;
        if (stock) {
          setSelectedSymbol(stock.symbol);
        }
        return;
      }
      case " ":
        event.preventDefault();
        if (tableRows[currentRow]?.original) {
          toggleWatchlist(tableRows[currentRow]!.original.symbol);
        }
        return;
      default:
        return;
    }

    event.preventDefault();
    setActiveCell(next);
    scrollToIndex(next.rowIndex);
  };

  return (
    <section className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/50 px-4 py-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">Screener grid</h2>
          <p id="grid-status" role="status" aria-live="polite" className="text-sm text-slate-500 dark:text-slate-400">
            Showing {rows.length.toLocaleString("en-IN")} stocks. Selected: {selectedSymbol ?? "None"}.
          </p>
        </div>
        <div className="text-xs uppercase tracking-[0.2em] text-slate-400">
          Virtualized rows • overscan 10
        </div>
      </div>

      <div
        id="data-grid"
        ref={parentRef}
        role="grid"
        aria-label="Stock Screener Results"
        aria-rowcount={tableRows.length}
        aria-colcount={visibleColumns.length}
        aria-describedby="grid-status"
        tabIndex={0}
        className="relative h-[38rem] overflow-auto"
        onClick={() => setMenu(null)}
        onKeyDown={handleKeyDown}
      >
        <div className="sticky top-0 z-30 flex min-w-max bg-white dark:bg-slate-900">
          {table.getHeaderGroups().map((headerGroup) =>
            headerGroup.headers.map((header) => {
              const isSorted =
                sortConfig.column === header.column.id
                  ? sortConfig.direction
                  : false;

              return (
                <GridHeaderCell
                  key={header.id}
                  header={header}
                  isSorted={isSorted}
                  onSort={handleSort}
                  onContextMenu={(event, columnId) => {
                    event.preventDefault();
                    setMenu({ x: event.clientX, y: event.clientY, columnId });
                  }}
                />
              );
            }),
          )}
        </div>

        <div className="relative min-w-max" style={{ height: rowVirtualizer.getTotalSize() }}>
          {tableRows.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center">
              <div className="mb-4 rounded-full bg-slate-50 dark:bg-slate-800 p-4">
                <svg className="h-8 w-8 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">No stocks match your criteria</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Try adjusting your filters or clearing them to see more results.
              </p>
            </div>
          ) : (
            rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const row = tableRows[virtualRow.index]!;
              return (
                <div
                  key={row.id}
                  role="row"
                  aria-rowindex={virtualRow.index + 1}
                  className={cn(
                    "absolute left-0 top-0 flex w-full min-w-max",
                    selectedSymbol === row.original.symbol && "bg-slate-50 dark:bg-slate-900",
                  )}
                  style={{
                    transform: `translateY(${virtualRow.start}px)`,
                    height: virtualRow.size,
                  }}
                  onClick={() => setSelectedSymbol(row.original.symbol)}
                >
                  {row.getVisibleCells().map((cell, columnIndex) => (
                    <GridCell
                      key={cell.id}
                      cell={cell}
                      rowIndex={virtualRow.index}
                      colIndex={columnIndex}
                      active={
                        activeCell?.rowIndex === virtualRow.index &&
                        activeCell.columnId === cell.column.id
                      }
                      onSelect={() => selectCell(virtualRow.index, cell.column.id)}
                    />
                  ))}
                </div>
              );
            })
          )}
        </div>
      </div>

      {menu ? (
        <div
          className="fixed z-40 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 shadow-xl"
          style={{ left: menu.x, top: menu.y }}
        >
          <button
            type="button"
            className="w-full rounded-xl px-3 py-2 text-left text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 dark:bg-slate-900"
            onClick={() => {
              togglePinnedColumn(menu.columnId);
              setMenu(null);
            }}
          >
            {pinnedColumns.includes(menu.columnId) ? "Unpin column" : "Pin column"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
