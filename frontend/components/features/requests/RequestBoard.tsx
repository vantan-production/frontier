"use client";

import Link from "next/link";
import { useMe } from "@/components/features/auth/AuthProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useMasters } from "@/hooks/useMasters";
import { usePageSearchParams } from "@/hooks/usePageSearchParams";
import { useApi, useQuery } from "@/hooks/useQuery";
import { cn } from "@/lib/cn";
import { toQueryString } from "@/lib/navigation";
import { loadSeatGroups } from "@/lib/seats";
import type { ChangeRequest } from "@/types/api";
import { RequestForm } from "./RequestForm";
import { RequestItem } from "./RequestItem";

const STATUS_TABS = [
  { value: "", label: "すべて" },
  { value: "0", label: "審査中" },
  { value: "1", label: "承認済み" },
  { value: "2", label: "却下" },
];

export function RequestBoard() {
  const { isAdmin } = useMe();
  const searchParams = usePageSearchParams("/requests");
  const status = searchParams.get("status") ?? "";
  const page = searchParams.get("page") ?? "1";

  const masters = useMasters();
  const seatGroups = useQuery("seat-groups", loadSeatGroups);
  const requests = useApi<ChangeRequest[]>(`/change-requests${toQueryString({ status, page })}`);

  const error = masters.error ?? seatGroups.error ?? requests.error;
  const lookup =
    masters.data && seatGroups.data
      ? { masters: masters.data, seatGroups: seatGroups.data }
      : null;

  function handleRetry() {
    masters.reload();
    seatGroups.reload();
    requests.reload();
  }

  return (
    <>
      <PageHeader
        title="基本情報変更申請"
        description="氏名・所属・役職・座席などを変えるときは、人事・管理者に申請します"
      />
      {error ? (
        <ErrorState error={error} onRetry={handleRetry} />
      ) : !lookup ? (
        <LoadingState />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[22rem_1fr]">
          <RequestForm lookup={lookup} onCreated={requests.reload} />
          <section aria-labelledby="request-list-heading" className="min-w-0">
            <h2 id="request-list-heading" className="font-bold">
              {isAdmin ? "全社員の申請" : "申請履歴"}
            </h2>
            <nav aria-label="状態で絞り込む" className="mb-3 flex border-b border-line">
              {STATUS_TABS.map((tab) => (
                <Link
                  key={tab.value}
                  href={`/requests${toQueryString({ status: tab.value })}`}
                  scroll={false}
                  aria-current={status === tab.value ? "true" : undefined}
                  className={cn(
                    "flex min-h-11 items-center border-b-2 px-3",
                    status === tab.value
                      ? "border-accent font-medium text-accent"
                      : "border-transparent text-ink-muted hover:text-ink",
                  )}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>
            {!requests.data ? (
              <LoadingState />
            ) : requests.data.data.length === 0 ? (
              <EmptyState>該当する申請はありません。</EmptyState>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {requests.data.data.map((request) => (
                  <li key={request.request_id}>
                    <RequestItem request={request} lookup={lookup} onChanged={handleRetry} />
                  </li>
                ))}
              </ul>
            )}
            {requests.data?.meta && (
              <Pagination
                meta={requests.data.meta}
                hrefFor={(next) => `/requests${toQueryString({ status, page: next })}`}
              />
            )}
          </section>
        </div>
      )}
    </>
  );
}
