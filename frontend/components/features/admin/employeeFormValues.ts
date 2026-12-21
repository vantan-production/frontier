import { maxLength, requireValue, validateEmail } from "@/lib/validation";
import type { EmployeeDetail } from "@/types/api";

export type EmployeeFormValues = {
  employee_code: string;
  name: string;
  name_kana: string;
  email: string;
  tel: string;
  hire_date: string;
  department_id: string;
  position_id: string;
  employment_type_id: string;
  seat_id: string;
};

export const EMPTY_EMPLOYEE: EmployeeFormValues = {
  employee_code: "",
  name: "",
  name_kana: "",
  email: "",
  tel: "",
  hire_date: "",
  department_id: "",
  position_id: "",
  employment_type_id: "",
  seat_id: "",
};

export function toFormValues(employee: EmployeeDetail): EmployeeFormValues {
  return {
    employee_code: employee.employee_code,
    name: employee.name,
    name_kana: employee.name_kana ?? "",
    email: employee.email ?? "",
    tel: employee.tel ?? "",
    hire_date: employee.hire_date,
    department_id: String(employee.department.department_id),
    position_id: String(employee.position?.position_id ?? ""),
    employment_type_id: String(employee.employment_type.employment_type_id),
    seat_id: String(employee.seat?.seat_id ?? ""),
  };
}

const toId = (value: string) => (value ? Number(value) : null);

/** 任意項目の空欄は null にする。PUT は全項目の置き換えなので、省略せずに送る */
export function toRequestBody(values: EmployeeFormValues) {
  return {
    employee_code: values.employee_code.trim(),
    name: values.name.trim(),
    name_kana: values.name_kana.trim() || null,
    email: values.email.trim(),
    tel: values.tel.trim() || null,
    hire_date: values.hire_date,
    department_id: toId(values.department_id),
    position_id: toId(values.position_id),
    employment_type_id: toId(values.employment_type_id),
    seat_id: toId(values.seat_id),
  };
}

export function validateEmployee(values: EmployeeFormValues) {
  return {
    employee_code:
      requireValue(values.employee_code, "社員番号を入力してください") ??
      maxLength(values.employee_code, 20, "社員番号"),
    name:
      requireValue(values.name, "氏名を入力してください") ?? maxLength(values.name, 100, "氏名"),
    name_kana: maxLength(values.name_kana, 100, "氏名かな"),
    email: validateEmail(values.email) ?? maxLength(values.email, 255, "メールアドレス"),
    tel: maxLength(values.tel, 20, "電話番号"),
    hire_date: requireValue(values.hire_date, "入社日を入力してください"),
    department_id: requireValue(values.department_id, "部署を選んでください"),
    employment_type_id: requireValue(values.employment_type_id, "雇用形態を選んでください"),
  };
}
