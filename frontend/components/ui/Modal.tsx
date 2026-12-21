"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type Placement = "center" | "left" | "right" | "bottom";

const PLACEMENT_CLASS: Record<Placement, string> = {
  center: "m-auto w-full max-w-md rounded-md p-5 animate-fade-in",
  left: "mr-auto h-dvh max-h-none w-72 animate-drawer-in",
  right: "ml-auto h-dvh max-h-none w-full max-w-sm animate-panel-in",
  bottom: "mt-auto max-h-[80dvh] w-full max-w-none rounded-t-lg p-5 animate-sheet-in",
};

type Props = {
  label: string;
  placement?: Placement;
  onClose: () => void;
  children: ReactNode;
};

/**
 * 表示している間だけマウントして使う。
 * dialog 要素の showModal に任せ、フォーカスの閉じ込めと Esc で閉じる動作を得ている。
 */
export function Modal({ label, placement = "center", onClose, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // 背景(dialog 自身)を押したときだけ閉じる
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "overflow-y-auto bg-surface text-ink shadow-lg",
        PLACEMENT_CLASS[placement],
      )}
    >
      {children}
    </dialog>
  );
}
