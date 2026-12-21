"use client";

import { useState } from "react";
import { useMe } from "@/components/features/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useAction } from "@/hooks/useAction";
import { apiSend } from "@/lib/api";
import { maxLength } from "@/lib/validation";

type Props = {
  requestId: number;
  summary: string;
  onReviewed: () => void;
  onClose: () => void;
};

export function ReviewDialog({ requestId, summary, onReviewed, onClose }: Props) {
  const { reload: reloadMe } = useMe();
  const showToast = useToast();
  const [comment, setComment] = useState("");
  const commentError = maxLength(comment, 500, "コメント");

  const { run: review, isPending } = useAction(async (status: 1 | 2) => {
    await apiSend("PATCH", `/change-requests/${requestId}`, {
      status,
      comment: comment.trim() || null,
    });
    showToast(status === 1 ? "申請を承認しました" : "申請を却下しました");
    // 管理者が自分の申請を承認した場合に、画面上の自分の情報も合わせる
    reloadMe();
    onReviewed();
  });
  const isDisabled = isPending || commentError !== undefined;

  return (
    <Modal label="申請を審査する" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <h2 className="text-base font-bold">申請を審査する</h2>
        <p className="text-ink-sub">{summary}</p>
        <TextAreaField
          label="コメント"
          rows={3}
          field={{
            name: "comment",
            value: comment,
            error: commentError,
            onChange: setComment,
            onBlur: () => {},
          }}
        />
        <div className="flex flex-wrap justify-end gap-2">
          <Button onClick={onClose}>キャンセル</Button>
          <Button variant="danger" disabled={isDisabled} onClick={() => review(2)}>
            却下する
          </Button>
          <Button variant="primary" disabled={isDisabled} onClick={() => review(1)}>
            承認する
          </Button>
        </div>
      </div>
    </Modal>
  );
}
