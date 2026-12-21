"use client";

import { X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useRef } from "react";
import { Modal } from "@/components/ui/Modal";
import { EmployeeProfile } from "./EmployeeProfile";

export function EmployeePanel({ employeeId }: { employeeId: string }) {
  const pathname = usePathname();
  // 別の画面へ移ってもスロットの中身がしばらく残るため、URL が一致する間だけ出す
  if (pathname !== `/employees/${employeeId}`) return null;
  return <PanelDialog employeeId={employeeId} />;
}

function PanelDialog({ employeeId }: { employeeId: string }) {
  const router = useRouter();
  const isClosing = useRef(false);

  // 画面が切り替わる前に続けて押されても、2画面分は戻らないようにする
  function handleClose() {
    if (isClosing.current) return;
    isClosing.current = true;
    router.back();
  }

  return (
    <Modal label="社員詳細" placement="right" onClose={handleClose}>
      <button
        type="button"
        aria-label="閉じる"
        onClick={handleClose}
        className="absolute top-2 right-2 flex size-11 items-center justify-center rounded-full text-ink-sub hover:bg-canvas"
      >
        <X size={18} aria-hidden />
      </button>
      <EmployeeProfile employeeId={employeeId} />
    </Modal>
  );
}
