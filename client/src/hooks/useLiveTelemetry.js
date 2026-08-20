import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';

const WS_URL = 'ws://localhost:4000/ws/telemetry';
const MAX_EVENTS = 60;

export function useLiveTelemetry(paused) {
  const [events, setEvents] = useState([]);
  const [connected, setConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const wsRef = useRef(null);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const connect = useCallback(() => {
    if (!isAuthenticated()) return;
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => {
      setConnected(false);
      // attempt reconnect after a short delay
      setTimeout(() => {
        if (wsRef.current === ws) connect();
      }, 3000);
    };
    ws.onerror = () => ws.close();
    ws.onmessage = (msg) => {
      if (pausedRef.current) return;
      try {
        const data = JSON.parse(msg.data);
        if (data.type === 'telemetry_batch') {
          setEvents((prev) => {
            const merged = [...data.events, ...prev];
            return merged.slice(0, MAX_EVENTS);
          });
          setLastUpdate(data.timestamp);
        }
      } catch {
        /* ignore malformed frame */
      }
    };
  }, [isAuthenticated]);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
      wsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { events, connected, lastUpdate };
}
