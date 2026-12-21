"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/States";
import { useForm } from "@/hooks/useForm";
import { login, toErrorMessage } from "@/lib/api";
import { toSafePath } from "@/lib/navigation";
import { requireValue, validateEmail } from "@/lib/validation";
import { useAuth } from "./AuthProvider";

export function LoginForm() {
  const auth = useAuth();
  const searchParams = useSearchParams();
  const isRegistered = searchParams.get("notice") === "registered";
  const next = searchParams.get("next");

  const { field, handleSubmit, isPending, formError } = useForm({
    initial: { email: "", password: "" },
    validate: (values) => ({
      email: validateEmail(values.email),
      password: requireValue(values.password, "パスワードを入力してください"),
    }),
    onSubmit: (values) => login(values.email.trim(), values.password),
  });

  useEffect(() => {
    // router だと、戻り先が社員詳細のとき背景の一覧が無いままパネルで開いてしまう
    if (auth.status === "member") window.location.replace(toSafePath(next));
  }, [auth.status, next]);

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <h1 className="text-lg font-bold">ログイン</h1>
      {isRegistered && (
        <p role="status" className="rounded-sm bg-success-soft px-3 py-2 text-success">
          アカウントを作成しました。設定したパスワードでログインしてください。
        </p>
      )}
      <TextField label="メールアドレス" type="email" autoComplete="username" field={field("email")} />
      <TextField
        label="パスワード"
        type="password"
        autoComplete="current-password"
        field={field("password")}
      />
      <FormError
        message={formError ?? (auth.status === "error" ? toErrorMessage(auth.error) : null)}
      />
      <Button type="submit" variant="primary" disabled={isPending}>
        {isPending ? "ログインしています…" : "ログインする"}
      </Button>
      <p className="text-center text-ink-sub">
        初めて利用する方は
        <Link href="/signup" className="ml-1 font-medium text-accent underline">
          アカウントを作成
        </Link>
      </p>
    </form>
  );
}
