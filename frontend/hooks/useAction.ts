"use client";

import { useRef, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { toErrorMessage } from "@/lib/api";

/** ボタン1つで終わる操作用。二重実行を防ぎ、失敗したらトーストで知らせる */
export function useAction<Args extends unknown[]>(
  action: (...args: Args) => Promise<void>,
) {
  const [isPending, setIsPending] = useState(false);
  const isRunning = useRef(false);
  const showToast = useToast();

  async function run(...args: Args) {
    if (isRunning.current) return;
    isRunning.current = true;
    setIsPending(true);
    try {
      await action(...args);
    } catch (error) {
      showToast(toErrorMessage(error), "error");
    } finally {
      isRunning.current = false;
      setIsPending(false);
    }
  }

  return { run, isPending };
}
