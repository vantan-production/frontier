"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { apiGet, type ApiResult } from "@/lib/api";

type Settled<T> = { key: string; data?: T; error?: unknown };

/**
 * key が変わるたびに読み込む。key が null の間は何もしない。
 * reload は表示中のデータを残したまま読み直す。
 */
export function useQuery<T>(
  key: string | null,
  fetcher: (signal: AbortSignal) => Promise<T>,
) {
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const [version, setVersion] = useState(0);
  const runFetcher = useEffectEvent(fetcher);

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    runFetcher(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setSettled({ key, data });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        // 読み直しに失敗しても、前回のデータは使う側が選べるように残す
        setSettled((previous) => ({
          key,
          error,
          data: previous?.key === key ? previous.data : undefined,
        }));
      },
    );
    return () => controller.abort();
  }, [key, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  const current = settled?.key === key ? settled : null;
  return {
    data: current?.data,
    error: current?.error,
    isLoading: key !== null && current === null,
    reload,
  };
}

/** API の GET を1本読む。data には { data, meta } が入る */
export function useApi<T>(path: string | null) {
  return useQuery<ApiResult<T>>(path, (signal) => apiGet<T>(path ?? "", signal));
}
