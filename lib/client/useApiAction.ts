"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, postJsonWithRetry } from "./http";

export interface ApiActionState<TResponse> {
  data: TResponse | null;
  error: string | null;
  loading: boolean;
}

/**
 * Wraps a POST API call with loading/error state, one automatic retry when the AI is busy,
 * an in-flight guard that ignores duplicate submissions, and abort-on-unmount.
 */
export function useApiAction<TBody, TResponse>(url: string) {
  const [state, setState] = useState<ApiActionState<TResponse>>({
    data: null,
    error: null,
    loading: false,
  });
  const inFlight = useRef(false);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  const run = useCallback(
    async (body: TBody): Promise<TResponse | null> => {
      if (inFlight.current) return null;
      inFlight.current = true;
      const controller = new AbortController();
      controllerRef.current = controller;
      setState((s) => ({ ...s, loading: true, error: null }));

      try {
        const data = await postJsonWithRetry<TResponse>(url, body, controller.signal);
        setState({ data, error: null, loading: false });
        return data;
      } catch (err) {
        if (controller.signal.aborted) return null;
        const message =
          err instanceof ApiError ? err.message : "Network error. Check your connection and retry.";
        setState((s) => ({ ...s, loading: false, error: message }));
        return null;
      } finally {
        inFlight.current = false;
      }
    },
    [url]
  );

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    inFlight.current = false;
    setState({ data: null, error: null, loading: false });
  }, []);

  return { ...state, run, reset };
}
