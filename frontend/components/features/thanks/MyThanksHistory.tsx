"use client";

import { useState } from "react";
import { useMe } from "@/components/features/auth/AuthProvider";
import { Card } from "@/components/ui/Card";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useApi } from "@/hooks/useQuery";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import type { ThanksMessage } from "@/types/api";

const TABS = [
  { value: "received", label: "もらった" },
  { value: "sent", label: "送った" },
] as const;

type HistoryType = (typeof TABS)[number]["value"];

export function MyThanksHistory() {
  const { me } = useMe();
  const [type, setType] = useState<HistoryType>("received");
  const { data, error, reload } = useApi<ThanksMessage[]>(
    `/employees/${me.employee_id}/thanks-messages?type=${type}&per_page=5`,
  );

  return (
    <Card title="自分のサンクス">
      <div role="group" aria-label="表示する履歴" className="mb-3 flex gap-1.5">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={type === value}
            onClick={() => setType(value)}
            className={cn(
              "min-h-11 rounded-full border px-4 text-xs transition-colors duration-150 sm:min-h-8",
              type === value
                ? "border-accent bg-accent-soft font-medium text-accent"
                : "border-line-strong text-ink-sub hover:border-ink-muted",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data ? (
        <LoadingState />
      ) : data.data.length === 0 ? (
        <p className="py-4 text-ink-muted">まだありません。</p>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted">
            全{data.meta?.total_count}件のうち新しい{data.data.length}件
          </p>
          <ul className="flex flex-col gap-3">
            {data.data.map((message) => (
              <li key={message.message_id}>
                <p className="text-xs text-ink-muted">
                  {type === "sent"
                    ? `${message.to_employee.name}さんへ`
                    : `${message.from_employee.name}さんから`}
                  <span className="ml-2">{formatDateTime(message.sent_at)}</span>
                </p>
                <p className="line-clamp-3 break-words">{message.body}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
