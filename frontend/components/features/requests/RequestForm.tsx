"use client";

import { useMe } from "@/components/features/auth/AuthProvider";
import { SeatOptions } from "@/components/features/employees/SeatOptions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useForm, type FieldBinding } from "@/hooks/useForm";
import { ApiError, apiSend } from "@/lib/api";
import { maxLength, requireValue } from "@/lib/validation";
import {
  currentValueOf,
  describeValue,
  isRequestField,
  REQUEST_FIELDS,
  type LookupData,
  type RequestField,
} from "./requestFields";

/** 反映先の列の長さ。申請の上限(255文字)より短く、超えると承認時に失敗する */
const TEXT_LIMITS: Partial<Record<RequestField, number>> = { name: 100, name_kana: 100, tel: 20 };

type Props = { lookup: LookupData; onCreated: () => void };

export function RequestForm({ lookup, onCreated }: Props) {
  const { me } = useMe();
  const showToast = useToast();

  const { values, setValue, field, reset, handleSubmit, isPending, formError } = useForm({
    initial: { target_field: "", after_value: "", reason: "" },
    validate: (current) => ({
      target_field: requireValue(current.target_field, "変更する項目を選んでください"),
      after_value: validateAfterValue(current.target_field, current.after_value),
      reason: maxLength(current.reason, 500, "理由"),
    }),
    onSubmit: async (current) => {
      try {
        await apiSend("POST", "/change-requests", current);
      } catch (error) {
        throw toAfterValueError(error);
      }
      showToast("申請しました。承認されるまでお待ちください");
      reset();
      onCreated();
    },
  });

  function validateAfterValue(target: string, value: string) {
    if (!isRequestField(target)) return undefined;
    const isBlank = requireValue(value, "変更後の値を入力してください");
    if (isBlank) return isBlank;
    if (value === currentValueOf(me, target)) return "現在の値と同じです";
    return maxLength(value, TEXT_LIMITS[target] ?? 255, REQUEST_FIELDS[target]);
  }

  const targetField = isRequestField(values.target_field) ? values.target_field : null;
  const targetBinding = field("target_field");

  return (
    <Card title="新しい申請">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <SelectField
          label="変更する項目"
          required
          field={{
            ...targetBinding,
            onChange: (value) => {
              targetBinding.onChange(value);
              setValue("after_value", "");
            },
          }}
        >
          <option value="">選んでください</option>
          {Object.entries(REQUEST_FIELDS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        {targetField && (
          <>
            <p>
              <span className="mr-2 text-xs font-medium text-ink-sub">現在の値</span>
              {describeValue(targetField, currentValueOf(me, targetField), lookup)}
            </p>
            <AfterValueField
              target={targetField}
              field={field("after_value")}
              lookup={lookup}
              occupantId={me.employee_id}
            />
          </>
        )}
        <TextAreaField label="理由・備考" field={field("reason")} rows={3} />
        <FormError message={formError} />
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "申請しています…" : "申請する"}
        </Button>
      </form>
    </Card>
  );
}

/**
 * 変更後の値の誤りは、API から対象の列名(department_id など)で返ることがある。
 * 画面では入力欄が1つなので after_value に読み替える。
 */
function toAfterValueError(error: unknown) {
  if (!(error instanceof ApiError)) return error;
  return new ApiError(
    error.status,
    error.code,
    error.message,
    error.details.map((detail) =>
      isRequestField(detail.field) ? { ...detail, field: "after_value" } : detail,
    ),
  );
}

type AfterValueFieldProps = {
  target: RequestField;
  field: FieldBinding;
  lookup: LookupData;
  occupantId: number;
};

function AfterValueField({ target, field, lookup, occupantId }: AfterValueFieldProps) {
  const { masters, seatGroups } = lookup;
  const label = "変更後の値";

  switch (target) {
    case "name":
    case "name_kana":
      return <TextField label={label} required field={field} />;
    case "tel":
      return <TextField label={label} required type="tel" field={field} />;
    case "hire_date":
      return <TextField label={label} required type="date" field={field} />;
    case "department_id":
      return (
        <SelectField label={label} required field={field}>
          <option value="">選んでください</option>
          {masters.departments.map((item) => (
            <option key={item.department_id} value={item.department_id}>
              {item.department_name}
            </option>
          ))}
        </SelectField>
      );
    case "position_id":
      return (
        <SelectField label={label} required field={field}>
          <option value="">選んでください</option>
          {masters.positions.map((item) => (
            <option key={item.position_id} value={item.position_id}>
              {item.position_name}
            </option>
          ))}
        </SelectField>
      );
    case "employment_type_id":
      return (
        <SelectField label={label} required field={field}>
          <option value="">選んでください</option>
          {masters.employmentTypes.map((item) => (
            <option key={item.employment_type_id} value={item.employment_type_id}>
              {item.employment_type_name}
            </option>
          ))}
        </SelectField>
      );
    case "seat_id":
      return (
        <SelectField label={label} required field={field}>
          <option value="">選んでください</option>
          <SeatOptions groups={seatGroups} occupantId={occupantId} />
        </SelectField>
      );
  }
}
