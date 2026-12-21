"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { clearSession } from "@/lib/session";
import { useAuth, useMe } from "./AuthProvider";

/** 未ログインならログイン画面へ送る。データの保護はバックエンドの認可が担う */
export function AuthGate({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (auth.status !== "guest") return;
    const current = window.location.pathname + window.location.search;
    router.replace(`/login?next=${encodeURIComponent(current)}`);
  }, [auth.status, router]);

  if (auth.status === "member") return children;
  if (auth.status === "error") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 p-6">
        <ErrorState error={auth.error} onRetry={auth.reload} />
        <Button onClick={clearSession}>ログイン画面に戻る</Button>
      </div>
    );
  }
  return <LoadingState label="ログイン状態を確認しています" />;
}

export function AdminOnly({ children }: { children: ReactNode }) {
  const { isAdmin } = useMe();
  if (isAdmin) return children;
  return (
    <p role="alert" className="py-16 text-center text-ink-sub">
      この画面は人事・管理者だけが利用できます。
    </p>
  );
}
