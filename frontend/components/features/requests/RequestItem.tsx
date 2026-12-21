"use client";

import { useState } from "react";
import { useMe } from "@/components/features/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { useAction } from "@/hooks/useAction";
import { apiSend } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import { CHANGE_REQUEST_STATUS_LABEL } from "@/lib/labels";
import type { ChangeRequest, ChangeRequestStatus } from "@/types/api";
import { describeValue, fieldLabelOf, type LookupData } from "./requestFields";
import { ReviewDialog } from "./ReviewDialog";

const STATUS_CLASS: Record<ChangeRequestStatus, string> = {
  0: "bg-warn-soft text-warn",
  1: "bg-success-soft text-success",
  2: "bg-danger-soft text-danger",
};

type Props = { request: ChangeRequest; lookup: LookupData; onChanged: () => void };

export function RequestItem({ request, lookup, onChanged }: Props) {
  const { me, isAdmin } = useMe();
  const showToast = useToast();
  const [dialog, setDialog] = useState<"withdraw" | "review" | null>(null);

  const isPendingReview = request.status === 0;
  const isMine = request.target_employee.employee_id === me.employee_id;
  const fieldLabel = fieldLabelOf(request.target_field);
  const after = describeValue(request.target_field, request.after_value, lookup);

  const { run: handleWithdraw, isPending: isWithdrawing } = useAction(async () => {
    await apiSend("DELETE", `/change-requests/${request.request_id}`);
    setDialog(null);
    showToast("申請を取り下げました");
    onChanged();
  });

  return (
    <article className="rounded-md border border-line bg-surface p-4 shadow-xs">
      <header className="flex items-start justify-between gap-3">
        <h3 className="font-bold">
          {isAdmin && `${request.target_employee.name}さんの`}
          {fieldLabel}の変更
        </h3>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
            STATUS_CLASS[request.status],
          )}
        >
          {CHANGE_REQUEST_STATUS_LABEL[request.status]}
        </span>
      </header>
      <p className="mt-1 break-words">
        <span className="text-ink-muted">
          {describeValue(request.target_field, request.before_value, lookup)}
        </span>
        <span aria-label="から" className="mx-2 text-ink-muted">
          →
        </span>
        <span className="font-medium">{after}</span>
      </p>
      {request.reason && (
        <p className="mt-1 break-words whitespace-pre-wrap text-ink-sub">理由：{request.reason}</p>
      )}
      <p className="mt-2 text-xs text-ink-muted">
        {formatDateTime(request.requested_at)}に申請 ・ 申請番号 {request.request_id}
      </p>
      {request.reviewed_at && (
        <p className="mt-1 text-xs break-words text-ink-muted">
          {formatDateTime(request.reviewed_at)}に{request.reviewed_by?.name}さんが
          {request.status === 1 ? "承認" : "却下"}
          {request.review_comment && `：${request.review_comment}`}
        </p>
      )}
      {isPendingReview && (isMine || isAdmin) && (
        <div className="mt-3 flex justify-end gap-2">
          {isMine && (
            <Button size="sm" onClick={() => setDialog("withdraw")}>
              取り下げる
            </Button>
          )}
          {isAdmin && (
            <Button size="sm" variant="primary" onClick={() => setDialog("review")}>
              審査する
            </Button>
          )}
        </div>
      )}
      {dialog === "withdraw" && (
        <ConfirmDialog
          title="申請を取り下げますか"
          description={`「${fieldLabel}」を「${after}」に変更する申請を取り下げます。取り下げた申請は履歴に残りません。`}
          confirmLabel="申請を取り下げる"
          isPending={isWithdrawing}
          onConfirm={() => handleWithdraw()}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "review" && (
        <ReviewDialog
          requestId={request.request_id}
          summary={`${request.target_employee.name}さんの「${fieldLabel}」を「${after}」に変更する申請です。承認すると社員情報にすぐ反映されます。`}
          onReviewed={() => {
            setDialog(null);
            onChanged();
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </article>
  );
}
