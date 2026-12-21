"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

type Tone = "success" | "error";
type ShowToast = (message: string, tone?: Tone) => void;

const TOAST_DURATION_MS = 4000;
const ToastContext = createContext<ShowToast | null>(null);

export function useToast() {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error("useToast は ToastProvider の中で使う");
  return showToast;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; tone: Tone } | null>(null);

  const popoverRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback<ShowToast>((message, tone = "success") => {
    setToast({ message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    // showModal で開いたダイアログより手前に出すため、毎回最前面へ載せ直す
    const popover = popoverRef.current;
    popover?.showPopover();
    const timer = setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => {
      clearTimeout(timer);
      popover?.hidePopover();
    };
  }, [toast]);

  return (
    <ToastContext value={showToast}>
      {children}
      <div
        ref={popoverRef}
        popover="manual"
        role="status"
        className="pointer-events-none fixed top-auto right-3 bottom-20 left-auto m-0 max-w-sm bg-transparent sm:right-5 sm:bottom-5"
      >
        {toast && (
          <p
            className={cn(
              "animate-fade-in rounded-md px-4 py-3 font-medium text-white shadow-lg",
              toast.tone === "error" ? "bg-danger" : "bg-ink",
            )}
          >
            {toast.message}
          </p>
        )}
      </div>
    </ToastContext>
  );
}
