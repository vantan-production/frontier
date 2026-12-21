"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { useApi } from "@/hooks/useQuery";
import { readSession, subscribeSession } from "@/lib/session";
import type { EmployeeDetail } from "@/types/api";

type AuthState =
  | { status: "loading" }
  | { status: "guest" }
  | { status: "error"; error: unknown; reload: () => void }
  | { status: "member"; me: EmployeeDetail; reload: () => void };

const AuthContext = createContext<AuthState>({ status: "loading" });

export function useAuth() {
  return useContext(AuthContext);
}

/** ログイン後の画面(AuthGate の内側)で使う */
export function useMe() {
  const auth = useAuth();
  if (auth.status !== "member") throw new Error("useMe は AuthGate の中で使う");
  return { me: auth.me, isAdmin: auth.me.role === "ADMIN", reload: auth.reload };
}

// リフレッシュトークンは期限まで変わらないので、ログインの識別に使える
const readLoginKey = () => readSession()?.refreshToken ?? "";

export function AuthProvider({ children }: { children: ReactNode }) {
  // サーバーでは sessionStorage を読めないため null(確認中)にする
  const loginKey = useSyncExternalStore(subscribeSession, readLoginKey, () => null);
  // 別の社員でログインし直したら内側を作り直し、前の人のデータを残さない
  if (!loginKey) {
    return (
      <AuthContext value={{ status: loginKey === null ? "loading" : "guest" }}>
        {children}
      </AuthContext>
    );
  }
  return <MemberProvider key={loginKey}>{children}</MemberProvider>;
}

function MemberProvider({ children }: { children: ReactNode }) {
  const { data, error, reload } = useApi<EmployeeDetail>("/me");

  let state: AuthState = { status: "loading" };
  if (data) state = { status: "member", me: data.data, reload };
  else if (error) state = { status: "error", error, reload };

  return <AuthContext value={state}>{children}</AuthContext>;
}
