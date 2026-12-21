"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/States";
import { useForm } from "@/hooks/useForm";
import { createAccount } from "@/lib/api";
import { requireValue, validateEmail, validateNewPassword } from "@/lib/validation";

export function SignupForm() {
  const router = useRouter();
  const { field, handleSubmit, isPending, formError } = useForm({
    initial: { employee_code: "", email: "", password: "", password_confirm: "" },
    validate: (values) => ({
      employee_code: requireValue(values.employee_code, "社員番号を入力してください"),
      email: validateEmail(values.email),
      password: validateNewPassword(values.password),
      password_confirm:
        values.password === values.password_confirm ? undefined : "パスワードが一致していません",
    }),
    onSubmit: async (values) => {
      await createAccount({
        employee_code: values.employee_code.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      router.push("/login?notice=registered");
    },
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <h1 className="text-lg font-bold">アカウント作成</h1>
        <p className="mt-1 text-ink-sub">
          人事に登録されている社員番号とメールアドレスで本人確認をします。
        </p>
      </div>
      <TextField label="社員番号" placeholder="EMP00123" field={field("employee_code")} required />
      <TextField
        label="メールアドレス"
        type="email"
        autoComplete="username"
        field={field("email")}
        required
      />
      <TextField
        label="パスワード"
        type="password"
        autoComplete="new-password"
        hint="8文字以上72文字以下。英字と数字を含めてください。"
        field={field("password")}
        required
      />
      <TextField
        label="パスワード(確認)"
        type="password"
        autoComplete="new-password"
        field={field("password_confirm")}
        required
      />
      <FormError message={formError} />
      <Button type="submit" variant="primary" disabled={isPending}>
        {isPending ? "作成しています…" : "アカウントを作成する"}
      </Button>
      <Link href="/login" className="text-center font-medium text-accent underline">
        ログインに戻る
      </Link>
    </form>
  );
}
