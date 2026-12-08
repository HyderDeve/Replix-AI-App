import { ApiError } from "@/lib/api";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

interface ApiState<T> {
  data: T | null;
  error: ApiError | null;
  loading: boolean;
}

/**
 * Runs an API call when the screen gains focus (so tabs show fresh data when you come back to them)
 * and exposes reload()/mutate(). Pass a stable function: a module-level endpoint such as
 * `plansApi.getSubscription`, or one wrapped in useCallback.
 */
export function useApi<T>(fetcher: () => Promise<T>) {
  const [state, setState] = useState<ApiState<T>>({ data: null, error: null, loading: true });
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await fetcher();
      if (mounted.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (mounted.current) setState((prev) => ({ ...prev, error: ApiError.from(error), loading: false }));
    }
  }, [fetcher]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  /** Replace the data without calling the server, e.g. after a PATCH that returned the new value. */
  const mutate = useCallback((data: T) => setState({ data, error: null, loading: false }), []);

  return { ...state, reload: load, mutate };
}
