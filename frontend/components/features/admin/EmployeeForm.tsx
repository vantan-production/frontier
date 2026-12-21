"use client";

import { SeatOptions } from "@/components/features/employees/SeatOptions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextField } from "@/components/ui/Field";
import { ErrorState, FormError } from "@/components/ui/States";
import { useForm } from "@/hooks/useForm";
import type { Masters } from "@/hooks/useMasters";
import { useQuery } from "@/hooks/useQuery";
import { ApiError } from "@/lib/api";
import { loadSeatGroups } from "@/lib/seats";
import { validateEmployee, type EmployeeFormValues } from "./employeeFormValues";

type Props = {
  initial: EmployeeFormValues;
  masters: Masters;
  employeeId?: number;
  submitLabel: string;
  onSubmit: (values: EmployeeFormValues) => Promise<void>;
};

/** 重複エラー(409)には details が付かないため、コードから該当する項目を割り当てる */
function withDuplicateField(error: unknown) {
  if (!(error instanceof ApiError)) return error;
  const field = { DUPLICATE_EMAIL: "email", DUPLICATE_EMPLOYEE_CODE: "employee_code" }[error.code];
  if (!field) return error;
  return new ApiError(error.status, error.code, error.message, [{ field, reason: error.message }]);
}

export function EmployeeForm({ initial, masters, employeeId, submitLabel, onSubmit }: Props) {
  const seatGroups = useQuery("seat-groups", loadSeatGroups);
  const { field, handleSubmit, isPending, formError } = useForm({
    initial,
    validate: validateEmployee,
    onSubmit: async (values) => {
      try {
        await onSubmit(values);
      } catch (error) {
        throw withDuplicateField(error);
      }
      // 座席の使用状況が変わるため、次に選ぶときに古い空席を見せない
      seatGroups.reload();
    },
  });

  // 座席を読めないまま保存すると、割り当て済みの座席を確かめられない
  if (seatGroups.error && !seatGroups.data) {
    return <ErrorState error={seatGroups.error} onRetry={seatGroups.reload} />;
  }

  return (
    <Card title="基本情報">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="社員番号"
            required
            placeholder="EMP00123"
            field={field("employee_code")}
          />
          <TextField label="入社日" required type="date" field={field("hire_date")} />
          <TextField label="氏名" required placeholder="山田 太郎" field={field("name")} />
          <TextField label="氏名かな" placeholder="やまだ たろう" field={field("name_kana")} />
          <TextField
            label="メールアドレス"
            required
            type="email"
            hint="ログインに使います"
            field={field("email")}
          />
          <TextField label="電話番号" type="tel" field={field("tel")} />
          <SelectField label="部署" required field={field("department_id")}>
            <option value="">選んでください</option>
            {masters.departments.map((item) => (
              <option key={item.department_id} value={item.department_id}>
                {item.department_name}
              </option>
            ))}
          </SelectField>
          <SelectField label="役職" field={field("position_id")}>
            <option value="">未設定</option>
            {masters.positions.map((item) => (
              <option key={item.position_id} value={item.position_id}>
                {item.position_name}
              </option>
            ))}
          </SelectField>
          <SelectField label="雇用形態" required field={field("employment_type_id")}>
            <option value="">選んでください</option>
            {masters.employmentTypes.map((item) => (
              <option key={item.employment_type_id} value={item.employment_type_id}>
                {item.employment_type_name}
              </option>
            ))}
          </SelectField>
          <SelectField label="座席" disabled={!seatGroups.data} field={field("seat_id")}>
            <option value="">未登録</option>
            {seatGroups.data && (
              <SeatOptions groups={seatGroups.data} occupantId={employeeId} />
            )}
          </SelectField>
        </div>
        <FormError message={formError} />
        <Button
          type="submit"
          variant="primary"
          disabled={isPending || !seatGroups.data}
          className="self-end"
        >
          {isPending ? "保存しています…" : submitLabel}
        </Button>
      </form>
    </Card>
  );
}
