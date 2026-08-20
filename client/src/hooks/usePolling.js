import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuthStore, API_BASE } from '../store/authStore';

export function usePolling(path, intervalMs) {
  const [data, setData] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = useAuthStore((s) => s.token);
  const expireSession = useAuthStore((s) => s.expireSession);
  const timerRef = useRef(null);

  const fetchOnce = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        expireSession();
        return;
      }
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const json = await res.json();
      setData(json);
      setLastUpdated(Date.now());
      setError(null);
    } catch (e) {
      setError(e.message || 'Fetch failed');
    } finally {
      setLoading(false);
    }
  }, [path, token, expireSession]);

  useEffect(() => {
    fetchOnce();
    timerRef.current = setInterval(fetchOnce, intervalMs);
    return () => clearInterval(timerRef.current);
  }, [fetchOnce, intervalMs]);

  return { data, lastUpdated, error, loading, refetch: fetchOnce };
}
