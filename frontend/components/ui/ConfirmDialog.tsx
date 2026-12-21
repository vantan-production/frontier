"use client";

import { Button } from "./Button";
import { Modal } from "./Modal";

type Props = {
  title: string;
  description: string;
  confirmLabel: string;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  isPending,
  onConfirm,
  onClose,
}: Props) {
  return (
    <Modal label={title} onClose={onClose}>
      <h2 className="text-base font-bold">{title}</h2>
      <p className="mt-2 text-ink-sub">{description}</p>
      <div className="mt-5 flex justify-end gap-2">
        <Button onClick={onClose}>キャンセル</Button>
        <Button variant="danger" onClick={onConfirm} disabled={isPending}>
          {isPending ? "処理中…" : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
