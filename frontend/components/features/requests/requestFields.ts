import type { Masters } from "@/hooks/useMasters";
import { formatDate } from "@/lib/format";
import type { FloorSeatGroup } from "@/lib/seats";
import type { EmployeeDetail } from "@/types/api";

/** 申請できる項目。バックエンドの ChangeRequestService が受け付けるものと揃える */
export const REQUEST_FIELDS = {
  name: "氏名",
  name_kana: "氏名かな",
  tel: "電話番号",
  hire_date: "入社日",
  department_id: "所属部署",
  position_id: "役職",
  employment_type_id: "雇用形態",
  seat_id: "座席",
} as const;

export type RequestField = keyof typeof REQUEST_FIELDS;

export function isRequestField(value: string): value is RequestField {
  return Object.hasOwn(REQUEST_FIELDS, value);
}

/** 今は申請なしで本人が変更できるが、過去の申請履歴には残っている項目 */
const PAST_FIELDS: Record<string, string> = { hobby: "趣味", self_pr: "自己PR" };

export function fieldLabelOf(field: string) {
  return isRequestField(field) ? REQUEST_FIELDS[field] : (PAST_FIELDS[field] ?? field);
}

export function currentValueOf(me: EmployeeDetail, field: RequestField): string | null {
  switch (field) {
    case "department_id":
      return String(me.department.department_id);
    case "position_id":
      return me.position && String(me.position.position_id);
    case "employment_type_id":
      return String(me.employment_type.employment_type_id);
    case "seat_id":
      return me.seat && String(me.seat.seat_id);
    default:
      return me[field] ?? null;
  }
}

export type LookupData = { masters: Masters; seatGroups: FloorSeatGroup[] };

/** 申請の値は ID の文字列で返るため、画面に出すときに名前へ直す */
export function describeValue(
  field: string,
  value: string | null,
  { masters, seatGroups }: LookupData,
): string {
  if (!value) return "未設定";
  const id = Number(value);
  switch (field) {
    case "department_id":
      return (
        masters.departments.find((item) => item.department_id === id)?.department_name ??
        `削除済みの部署(ID ${value})`
      );
    case "position_id":
      return (
        masters.positions.find((item) => item.position_id === id)?.position_name ??
        `削除済みの役職(ID ${value})`
      );
    case "employment_type_id":
      return (
        masters.employmentTypes.find((item) => item.employment_type_id === id)
          ?.employment_type_name ?? `削除済みの雇用形態(ID ${value})`
      );
    case "seat_id": {
      const group = seatGroups.find(({ seats }) => seats.some((seat) => seat.seat_id === id));
      const seat = group?.seats.find((item) => item.seat_id === id);
      return group && seat ? `${group.label} ${seat.seat_number}` : `削除済みの座席(ID ${value})`;
    }
    case "hire_date":
      return formatDate(value);
    default:
      return value;
  }
}
