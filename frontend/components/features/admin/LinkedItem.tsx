"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { useAction } from "@/hooks/useAction";
import { apiSend } from "@/lib/api";

type Props = {
  name: string;
  /** 解除するときに DELETE を送る先 */
  path: string;
  onRemoved: () => void;
  children: ReactNode;
};

/** 社員に紐付いたスキル・資格・プロジェクトの1行。解除の確認までを受け持つ */
export function LinkedItem({ name, path, onRemoved, children }: Props) {
  const showToast = useToast();
  const [isConfirming, setIsConfirming] = useState(false);
  const { run: handleRemove, isPending } = useAction(async () => {
    await apiSend("DELETE", path);
    setIsConfirming(false);
    showToast(`「${name}」を外しました`);
    onRemoved();
  });

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{name}</span>
        {children}
      </span>
      <Button size="sm" onClick={() => setIsConfirming(true)} aria-label={`${name}を外す`}>
        外す
      </Button>
      {isConfirming && (
        <ConfirmDialog
          title={`「${name}」を外しますか`}
          description="この社員の登録から外します。習熟度や日付などの入力内容も消えます。"
          confirmLabel="登録から外す"
          isPending={isPending}
          onConfirm={() => handleRemove()}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </li>
  );
}
