import type { ReactNode } from "react";
import { ApiError, toErrorMessage } from "@/lib/api";
import { Button } from "./Button";

export function LoadingState({ label = "読み込んでいます" }: { label?: string }) {
  return (
    <p role="status" className="py-12 text-center text-ink-muted">
      {label}…
    </p>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  // 権限不足や該当なしは、やり直しても結果が変わらない
  const canRetry = !(error instanceof ApiError && [403, 404].includes(error.status));
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-md border border-line bg-surface px-4 py-10 text-center"
    >
      <p className="text-ink-sub">{toErrorMessage(error)}</p>
      {canRetry && <Button onClick={onRetry}>もう一度読み込む</Button>}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-line-strong px-4 py-10 text-center text-ink-muted">
      {children}
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-sm bg-danger-soft px-3 py-2 text-sm text-danger">
      {message}
    </p>
  );
}
