"use client";

import { useEffect, useRef } from "react";
import { useStockStore } from "@/stores/stock-store";
import { useOnlineStatus } from "@/hooks/use-online-status";
import type { LivePriceUpdate } from "@/types/market";

const RECONNECT_DELAYS = [1000, 2000, 4000, 8000, 16000];

function getWebSocketUrl() {
  if (typeof window === "undefined") {
    return "";
  }

  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/realtime`;
}

export function useRealtimeUpdates(enabled: boolean) {
  const isOnline = useOnlineStatus();
  const batchUpdatePrices = useStockStore((state) => state.batchUpdatePrices);
  const setConnectionStatus = useStockStore((state) => state.setConnectionStatus);
  const reconnectAttemptRef = useRef(0);
  const socketRef = useRef<WebSocket | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const queueRef = useRef<Map<string, LivePriceUpdate>>(new Map());
  const manualCloseRef = useRef(false);

  useEffect(() => {
    if (!enabled || !isOnline) {
      setConnectionStatus("disconnected");
      return;
    }

    manualCloseRef.current = false;
    setConnectionStatus("connecting");

    const flush = () => {
      if (queueRef.current.size === 0) {
        rafRef.current = null;
        return;
      }

      batchUpdatePrices([...queueRef.current.values()]);
      queueRef.current.clear();
      rafRef.current = null;
    };

    const connect = () => {
      const socket = new WebSocket(getWebSocketUrl());
      socketRef.current = socket;

      socket.addEventListener("open", () => {
        reconnectAttemptRef.current = 0;
        setConnectionStatus("connected");
      });

      socket.addEventListener("message", (event) => {
        const payload = JSON.parse(event.data) as { type: string; updates?: LivePriceUpdate[] };

        if (!payload.updates) {
          return;
        }

        payload.updates.forEach((update) => {
          queueRef.current.set(update.symbol, update);
        });

        if (rafRef.current === null) {
          rafRef.current = window.requestAnimationFrame(flush);
        }
      });

      socket.addEventListener("close", () => {
        socketRef.current = null;

        if (manualCloseRef.current || !isOnline) {
          setConnectionStatus("disconnected");
          return;
        }

        const delay = RECONNECT_DELAYS[Math.min(reconnectAttemptRef.current, RECONNECT_DELAYS.length - 1)]!;
        reconnectAttemptRef.current += 1;
        setConnectionStatus("reconnecting");
        timeoutRef.current = window.setTimeout(connect, delay);
      });

      socket.addEventListener("error", () => {
        socket.close();
      });
    };

    connect();

    return () => {
      manualCloseRef.current = true;
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      socketRef.current?.close();
      setConnectionStatus("disconnected");
    };
  }, [batchUpdatePrices, enabled, isOnline, setConnectionStatus]);
}
