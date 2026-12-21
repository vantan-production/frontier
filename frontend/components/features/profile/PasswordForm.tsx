"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useForm } from "@/hooks/useForm";
import { apiSend } from "@/lib/api";
import { clearSession } from "@/lib/session";
import { requireValue, validateNewPassword } from "@/lib/validation";

export function PasswordForm() {
  const showToast = useToast();
  const { field, handleSubmit, isPending, formError } = useForm({
    initial: { current_password: "", new_password: "", password_confirm: "" },
    validate: (values) => ({
      current_password: requireValue(
        values.current_password,
        "現在のパスワードを入力してください",
      ),
      new_password: validateNewPassword(values.new_password),
      password_confirm:
        values.new_password === values.password_confirm
          ? undefined
          : "新しいパスワードと一致していません",
    }),
    onSubmit: async (values) => {
      await apiSend("PATCH", "/me/password", {
        current_password: values.current_password,
        new_password: values.new_password,
      });
      showToast("パスワードを変更しました。もう一度ログインしてください");
      // サーバー側で全端末のトークンが失効するため、この端末からも消す
      clearSession();
    },
  });

  return (
    <Card title="パスワードの変更">
      <form onSubmit={handleSubmit} noValidate className="flex max-w-md flex-col gap-4">
        <TextField
          label="現在のパスワード"
          type="password"
          autoComplete="current-password"
          field={field("current_password")}
        />
        <TextField
          label="新しいパスワード"
          type="password"
          autoComplete="new-password"
          hint="8文字以上72文字以下。英字と数字を含めてください。"
          field={field("new_password")}
        />
        <TextField
          label="新しいパスワード(確認)"
          type="password"
          autoComplete="new-password"
          field={field("password_confirm")}
        />
        <p className="text-xs text-ink-muted">
          変更すると、すべての端末でログアウトします。
        </p>
        <FormError message={formError} />
        <Button type="submit" disabled={isPending} className="self-start">
          {isPending ? "変更しています…" : "パスワードを変更する"}
        </Button>
      </form>
    </Card>
  );
}
