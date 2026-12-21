"use client";

import { useState } from "react";
import { useMe } from "@/components/features/auth/AuthProvider";
import { EmployeePicker } from "@/components/features/employees/EmployeePicker";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextAreaField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useForm } from "@/hooks/useForm";
import { apiSend } from "@/lib/api";
import { maxLength, requireValue } from "@/lib/validation";
import type { EmployeeSummary } from "@/types/api";

const MAX_BODY_LENGTH = 300;

type Props = { initialRecipient: EmployeeSummary | null; onSent: () => void };

export function ThanksForm({ initialRecipient, onSent }: Props) {
  const { me } = useMe();
  const showToast = useToast();
  const [recipient, setRecipient] = useState(initialRecipient);

  const { values, setValue, field, reset, handleSubmit, isPending, formError } = useForm({
    initial: { to_employee_id: String(initialRecipient?.employee_id ?? ""), body: "" },
    validate: (current) => ({
      to_employee_id: requireValue(current.to_employee_id, "宛先を選んでください"),
      body:
        requireValue(current.body, "メッセージを入力してください") ??
        maxLength(current.body, MAX_BODY_LENGTH, "メッセージ"),
    }),
    onSubmit: async (current) => {
      await apiSend("POST", "/thanks-messages", {
        to_employee_id: Number(current.to_employee_id),
        body: current.body,
      });
      showToast(`${recipient?.name ?? ""}さんにサンクスを送りました`);
      setRecipient(null);
      reset({ to_employee_id: "", body: "" });
      onSent();
    },
  });

  function handleRecipientChange(employee: EmployeeSummary | null) {
    setRecipient(employee);
    setValue("to_employee_id", String(employee?.employee_id ?? ""));
  }

  return (
    <Card title="メッセージを送る">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <EmployeePicker
          label="宛先"
          name="to_employee_id"
          selected={recipient}
          excludeId={me.employee_id}
          error={field("to_employee_id").error}
          onSelect={handleRecipientChange}
        />
        <TextAreaField
          label="メッセージ"
          field={field("body")}
          rows={3}
          placeholder="例：先日はレビューを手伝っていただき、ありがとうございました。"
          hint={`全社員に公開されます。${values.body.length} / ${MAX_BODY_LENGTH}文字`}
        />
        <FormError message={formError} />
        <Button type="submit" variant="primary" disabled={isPending} className="self-end">
          {isPending ? "送信しています…" : "サンクスを送る"}
        </Button>
      </form>
    </Card>
  );
}
