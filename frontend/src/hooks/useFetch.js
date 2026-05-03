/**
 * hooks/useFetch.js
 * ─────────────────
 * Generic data-fetching hook. Manages loading/error/data state.
 *
 * Usage:
 *   const { data, loading, error, refetch } = useFetch(fetchTimeline, 'Tamil Nadu');
 *
 * The fetcher function is re-called whenever `deps` change (like useEffect).
 */
import { useState, useEffect, useCallback } from 'react';

/**
 * @param {Function} fetcherFn  – async function that returns data
 * @param {...any}   args       – arguments forwarded to fetcherFn
 */
function useFetch(fetcherFn, ...args) {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcherFn(...args);
      setData(result);
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetcherFn, JSON.stringify(args)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, error, refetch: fetch };
}

export default useFetch;
