"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useForm } from "@/hooks/useForm";
import type { Masters } from "@/hooks/useMasters";
import { apiSend } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { requireValue } from "@/lib/validation";
import type { EmployeeDetail } from "@/types/api";
import { LinkedItem } from "./LinkedItem";

type Props = { employee: EmployeeDetail; masters: Masters; onChanged: () => void };

export function CertificationEditor({ employee, masters, onChanged }: Props) {
  const showToast = useToast();
  const basePath = `/employees/${employee.employee_id}/certifications`;
  const linkedIds = new Set(employee.certifications.map((item) => item.certification_id));

  const { field, reset, handleSubmit, isPending, formError } = useForm({
    initial: { certification_id: "", acquire_date: "" },
    validate: (values) => ({
      certification_id: requireValue(values.certification_id, "資格を選んでください"),
      acquire_date: requireValue(values.acquire_date, "取得日を入力してください"),
    }),
    onSubmit: async (values) => {
      await apiSend("POST", basePath, {
        certification_id: Number(values.certification_id),
        acquire_date: values.acquire_date,
      });
      showToast("資格を追加しました");
      reset();
      onChanged();
    },
  });

  return (
    <Card title="資格">
      <ul className="mb-4 divide-y divide-line">
        {employee.certifications.map((item) => (
          <LinkedItem
            key={item.certification_id}
            name={item.certification_name}
            path={`${basePath}/${item.certification_id}`}
            onRemoved={onChanged}
          >
            <span className="text-xs text-ink-muted">{formatDate(item.acquire_date)}取得</span>
          </LinkedItem>
        ))}
      </ul>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <div className="grid items-start gap-3 sm:grid-cols-2">
          <SelectField label="追加する資格" field={field("certification_id")}>
            <option value="">選んでください</option>
            {masters.certifications
              .filter((item) => !linkedIds.has(item.certification_id))
              .map((item) => (
                <option key={item.certification_id} value={item.certification_id}>
                  {item.certification_name}
                </option>
              ))}
          </SelectField>
          <TextField label="取得日" type="date" field={field("acquire_date")} />
        </div>
        <FormError message={formError} />
        <Button type="submit" disabled={isPending} className="self-end">
          資格を追加する
        </Button>
      </form>
    </Card>
  );
}
