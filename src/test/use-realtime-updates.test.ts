import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRealtimeUpdates } from '@/hooks/use-realtime-updates';
import { useStockStore } from '@/stores/stock-store';

// Mock the online status hook
vi.mock('@/hooks/use-online-status', () => ({
  useOnlineStatus: vi.fn(() => true),
}));

describe('useRealtimeUpdates', () => {
  let mockWebSocket: any;

  beforeEach(() => {
    // Reset Zustand store
    useStockStore.setState({
      connectionStatus: 'disconnected',
      livePrices: {},
    });

    // Mock WebSocket
    mockWebSocket = {
      addEventListener: vi.fn(),
      close: vi.fn(),
      send: vi.fn(),
    };
    
    global.WebSocket = class {
      addEventListener = mockWebSocket.addEventListener;
      close = mockWebSocket.close;
      send = mockWebSocket.send;
    } as any;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('connects when enabled and online', () => {
    renderHook(() => useRealtimeUpdates(true));

    expect(useStockStore.getState().connectionStatus).toBe('connecting');
    
    // Simulate open event
    const openHandler = mockWebSocket.addEventListener.mock.calls.find(
      (call: any) => call[0] === 'open'
    )[1];
    
    act(() => {
      openHandler();
    });
    
    expect(useStockStore.getState().connectionStatus).toBe('connected');
  });

  it('disconnects when disabled', () => {
    const { rerender, unmount } = renderHook(({ enabled }) => useRealtimeUpdates(enabled), {
      initialProps: { enabled: true }
    });

    // Simulate open
    const openHandler = mockWebSocket.addEventListener.mock.calls.find(
      (call: any) => call[0] === 'open'
    )[1];
    act(() => { openHandler(); });

    // Disable
    rerender({ enabled: false });
    
    expect(mockWebSocket.close).toHaveBeenCalledTimes(1);
    expect(useStockStore.getState().connectionStatus).toBe('disconnected');
    
    unmount();
  });

  it('attempts to reconnect on unexpected close', () => {
    renderHook(() => useRealtimeUpdates(true));
    
    // Simulate close event (unexpected)
    const closeHandler = mockWebSocket.addEventListener.mock.calls.find(
      (call: any) => call[0] === 'close'
    )[1];
    
    act(() => {
      closeHandler();
    });
    
    expect(useStockStore.getState().connectionStatus).toBe('reconnecting');
  });
  
  it('batches price updates', () => {
    // Mock requestAnimationFrame
    const mockRaf = vi.fn((cb) => setTimeout(cb, 16));
    vi.stubGlobal('requestAnimationFrame', mockRaf);
    
    renderHook(() => useRealtimeUpdates(true));
    
    const messageHandler = mockWebSocket.addEventListener.mock.calls.find(
      (call: any) => call[0] === 'message'
    )[1];
    
    act(() => {
      messageHandler({
        data: JSON.stringify({
          type: 'update',
          updates: [{ symbol: 'AAPL', lastPrice: 150, changeAbsolute: 1, changePercent: 0.6, volume: 100 }]
        })
      });
      
      messageHandler({
        data: JSON.stringify({
          type: 'update',
          updates: [{ symbol: 'GOOG', lastPrice: 2800, changeAbsolute: 10, changePercent: 0.3, volume: 200 }]
        })
      });
    });
    
    // Should have scheduled a flush
    expect(mockRaf).toHaveBeenCalledTimes(1);
    
    // Fast forward RAF
    act(() => {
      vi.runAllTimers();
    });
    
    const store = useStockStore.getState();
    expect(Object.keys(store.livePrices).length).toBe(2);
    expect(store.livePrices['AAPL']?.lastPrice).toBe(150);
    expect(store.livePrices['GOOG']?.lastPrice).toBe(2800);
  });
});
