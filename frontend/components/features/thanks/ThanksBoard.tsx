"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePageSearchParams } from "@/hooks/usePageSearchParams";
import { useApi } from "@/hooks/useQuery";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { toQueryString } from "@/lib/navigation";
import type { EmployeeDetail, ThanksMessage } from "@/types/api";
import { MyThanksHistory } from "./MyThanksHistory";
import { ThanksForm } from "./ThanksForm";
import { ThanksMessageItem } from "./ThanksMessageItem";

const PER_PAGE = 20;

export function ThanksBoard() {
  const router = useRouter();
  const searchParams = usePageSearchParams("/thanks");
  const page = searchParams.get("page") ?? "1";
  const recipientId = searchParams.get("to");

  const timeline = useApi<ThanksMessage[]>(
    `/thanks-messages${toQueryString({ page, per_page: PER_PAGE })}`,
  );
  const recipient = useApi<EmployeeDetail>(
    recipientId ? `/employees/${encodeURIComponent(recipientId)}` : null,
  );

  function handleSent() {
    timeline.reload();
    // 送った内容が見えるよう、宛先の指定を外して先頭のページへ戻す
    router.replace("/thanks", { scroll: false });
  }

  return (
    <>
      <PageHeader title="サンクスメッセージ" description="感謝の気持ちを全社で共有できます" />
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {recipient.isLoading ? (
            <LoadingState label="宛先を読み込んでいます" />
          ) : recipient.error ? (
            <div className="flex flex-col items-center gap-2">
              <ErrorState error={recipient.error} onRetry={recipient.reload} />
              <Link href="/thanks" className="text-accent underline">
                宛先を選び直す
              </Link>
            </div>
          ) : (
            <ThanksForm
              key={recipientId}
              initialRecipient={recipient.data?.data ?? null}
              onSent={handleSent}
            />
          )}
          <section aria-labelledby="timeline-heading">
            <h2 id="timeline-heading" className="mb-2 font-bold">
              みんなのサンクス
            </h2>
            {timeline.error ? (
              <ErrorState error={timeline.error} onRetry={timeline.reload} />
            ) : !timeline.data ? (
              <LoadingState />
            ) : timeline.data.data.length === 0 ? (
              <EmptyState>まだメッセージはありません。最初の「ありがとう」を送ってみましょう。</EmptyState>
            ) : (
              <ul className="divide-y divide-line rounded-md border border-line bg-surface shadow-xs">
                {timeline.data.data.map((message) => (
                  <li key={message.message_id}>
                    <ThanksMessageItem message={message} />
                  </li>
                ))}
              </ul>
            )}
            {timeline.data?.meta && (
              <Pagination
                meta={timeline.data.meta}
                hrefFor={(next) => `/thanks${toQueryString({ page: next })}`}
              />
            )}
          </section>
        </div>
        {/* 送信後に自分の履歴も読み直させる */}
        <MyThanksHistory key={timeline.data?.meta?.total_count} />
      </div>
    </>
  );
}
