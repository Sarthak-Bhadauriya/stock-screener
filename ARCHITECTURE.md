# Architecture Document

## Overview
The Stock Screener application is a high-performance React application built with Next.js 14 (App Router) and Tailwind CSS. It is designed to handle real-time market data for 5,000+ instruments seamlessly, utilizing virtual scrolling and intelligent state management.

## Component Hierarchy Diagram

```mermaid
graph TD
    A[ScreenerShell] --> B[Header]
    A --> C[FilterPanel]
    A --> D[DataGrid]
    A --> E[StockChart Modal / Panel]
    A --> F[KeyboardShortcutsModal]
    
    C --> C1[RangeFilter]
    C --> C2[MultiSelectFilter]
    C --> C3[SingleSelectFilter]
    C --> C4[BooleanFilter]
    
    D --> D1[VirtualScroll Container]
    D1 --> D2[Grid Headers]
    D1 --> D3[Grid Rows]
    D3 --> D4[Specialized Cell Renderers]
    D4 --> D4a[PriceCell]
    D4 --> D4b[ChangeCell]
    D4 --> D4c[VolumeCell]
    D4 --> D4d[RSICell]
```

## State Management Flow

The application divides state into three distinct layers to optimize performance and prevent unnecessary re-renders.

```mermaid
flowchart LR
    subgraph Server State
        RQ[React Query] -->|Fetches Initial Data| API[Mock API /stocks]
        RQ -->|Provides Data| App[Application UI]
    end

    subgraph Client State
        ZStore[Zustand Store] -->|activeFilters, sortConfig| FilterEngine[Filter Engine]
        App -->|Dispatches Actions| ZStore
        FilterEngine -->|Filtered & Sorted Data| Grid[Data Grid]
    end

    subgraph Real-Time State
        WS[WebSocket Client] -->|Batched Price Updates| ZImmer[Zustand Immer Draft]
        ZImmer -->|Cell-Level Re-renders| Cells[Memoized Cell Components]
        ZImmer -->|Chart Re-renders| Chart[Stock Chart]
    end
```

## Decision Log

1. **Next.js 14 App Router**: Selected for its robust routing architecture, automatic code-splitting, and seamless server-side API integration (mock data).
2. **Zustand with Immer**: Picked over Redux or React Context. Zustand provides a boilerplate-free state manager, and when combined with `immer`, it allows efficient mutable draft updates (essential for processing fast incoming WebSocket patches). We deliberately separate the WebSocket `livePrices` Map from structural UI states.
3. **TanStack Table & TanStack Virtual**: Crucial for large dataset handling. TanStack Virtual strictly manages DOM node reuse, enabling 5,000+ rows to scroll at 60 FPS without memory bloat. TanStack Table acts as a headless UI, providing maximum styling flexibility with Tailwind.
4. **Lightweight Charts (TradingView)**: Chosen over D3 or Recharts because it is purpose-built for high-performance financial data rendering (using Canvas). It easily handles large OHLCV datasets and real-time appends without frame drops.
5. **Vitest**: Provides rapid, native ES-module testing. It perfectly integrates with our Vite/Next.js environment and executes significantly faster than Jest, supporting `jsdom` testing for React components natively.
