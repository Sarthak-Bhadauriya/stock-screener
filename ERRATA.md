# Errata & Deliberate Technical Errors

This document identifies and explains the three deliberate technical errors hidden within the project requirements PDF, and details how they were corrected in this implementation.

## 1. WebSocket Reconnection Logic (Memory Leak / Zombie Connections)
**Location in PDF**: Section A4.2 (Page 12), `useWebSocket.ts` hook snippet.

**Error Explanation**: 
The PDF provides the following code for the `onclose` event handler:
```typescript
ws.onclose = () => {
    const delay = RECONNECT_DELAYS[...];
    reconnectAttempt.current++;
    setTimeout(connect, delay);
};
```
And the cleanup effect:
```typescript
useEffect(() => { connect(); return () => wsRef.current?.close(); }, [connect]);
```
When the React component unmounts, the cleanup function intentionally calls `wsRef.current?.close()`. However, calling `.close()` explicitly triggers the `onclose` event handler. Because the `onclose` handler does not verify whether the closure was intentional or if the component is still mounted, it blindly schedules a `setTimeout` to `connect()` again. This causes the WebSocket to reconnect in the background infinitely, creating "zombie" connections and a severe memory leak.

**Correction**: 
In our `use-realtime-updates.ts` implementation, we introduced a `manualCloseRef` boolean ref. When the cleanup function runs, we set `manualCloseRef.current = true` and call `clearTimeout(timeoutRef.current)`. In the `onclose` handler, we early-return and prevent scheduling a reconnection if `manualCloseRef.current` is true.

## 2. TypeScript Type Definitions (`FilterConfig.field`)
**Location in PDF**: Section A1.3 (Page 51), TypeScript Interfaces.

**Error Explanation**: 
The PDF strictly types the `field` property in `FilterConfig` as `keyof Stock`:
```typescript
export interface FilterConfig {
  id: string;
  field: keyof Stock;
  // ...
}
```
This forces all filters to operate exclusively on properties that exist on the `Stock` interface. However, the mandatory filter criteria (Section A6.1, Page 16) include custom/derived filters such as "Price vs SMA 50", "Watchlist Only", and "Recently Updated (WebSocket)". None of these are static properties of the `Stock` interface. If implemented exactly as written in the PDF, TypeScript will throw compilation errors when attempting to create configuration objects for these custom filters.

**Correction**:
We extended the type definition to allow for custom filter fields, either by defining a broader union type that includes the necessary custom field strings, or by relaxing the `field` to accommodate non-stock properties evaluated inside custom predicates in the `filter-engine`.

## 3. Indicator Calculation (Volume Profile Edge Case)
**Location in PDF**: Section B5 (Page 77), Volume Profile Bucket Calculation.

**Error Explanation**: 
The PDF defines the bucket size calculation for Volume Profile as:
```text
Step 1: PriceMin = min(Low) over visible period, PriceMax = max(High) over visible period.
Step 2: BucketSize = (PriceMax - PriceMin) / N.
Step 3: ... distribute the candle's volume proportionally across the price buckets...
```
This algorithm works fine for standard volatile data. However, if the visible price range is completely flat (i.e., `PriceMax === PriceMin`), `BucketSize` becomes `0`. In Step 3, determining which bucket a price falls into usually involves dividing by `BucketSize` (e.g., `Math.floor((Price - PriceMin) / BucketSize)`). Dividing by zero results in `Infinity`, crashing the chart rendering and corrupting the volume aggregation.

**Correction**: 
In `src/lib/indicators.ts` (`calculateVolumeProfile`), we explicitly protect against this mathematical edge case by ensuring the spread is at least a minimal non-zero value or explicitly handling a flat spread:
```typescript
const spread = Math.max(maximum - minimum, 1); // Avoids spread of 0
const size = spread / bucketCount;
```
