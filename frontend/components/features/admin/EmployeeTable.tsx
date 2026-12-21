"use client";

import Link from "next/link";
import { useState } from "react";
import { useMe } from "@/components/features/auth/AuthProvider";
import { Avatar } from "@/components/features/employees/Avatar";
import { Button, buttonClass } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { useAction } from "@/hooks/useAction";
import { apiSend } from "@/lib/api";
import type { EmployeeListItem } from "@/types/api";

type Props = { employees: EmployeeListItem[]; isRetired: boolean; onChanged: () => void };

const CELL_CLASS = "px-3.5 py-2.5";

export function EmployeeTable({ employees, isRetired, onChanged }: Props) {
  const { me } = useMe();
  const showToast = useToast();
  const [retiring, setRetiring] = useState<EmployeeListItem | null>(null);

  const { run: handleRetire, isPending } = useAction(async (employee: EmployeeListItem) => {
    await apiSend("DELETE", `/employees/${employee.employee_id}`);
    setRetiring(null);
    showToast(`${employee.name}さんを退職にしました`);
    onChanged();
  });

  return (
    <div className="overflow-x-auto rounded-md border border-line bg-surface shadow-xs">
      <table className="w-full min-w-xl text-left">
        <thead className="border-b border-line bg-canvas text-xs text-ink-muted">
          <tr>
            <th scope="col" className={CELL_CLASS}>社員</th>
            <th scope="col" className={CELL_CLASS}>部署</th>
            <th scope="col" className={CELL_CLASS}>役職</th>
            <th scope="col" className={CELL_CLASS}>操作</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {employees.map((employee) => (
            <tr key={employee.employee_id} className="hover:bg-surface-muted">
              <th scope="row" className={CELL_CLASS}>
                <span className="flex items-center gap-2.5">
                  <Avatar employee={employee} size="xs" />
                  <span>
                    <span className="block font-bold">{employee.name}</span>
                    <span className="block text-xs font-normal text-ink-muted">
                      {employee.name_kana}
                    </span>
                  </span>
                </span>
              </th>
              <td className={CELL_CLASS}>{employee.department.department_name}</td>
              <td className={CELL_CLASS}>{employee.position?.position_name ?? "未設定"}</td>
              <td className={CELL_CLASS}>
                <span className="flex gap-1.5">
                  <Link
                    href={`/employees/${employee.employee_id}`}
                    scroll={false}
                    className={buttonClass("secondary", "sm")}
                  >
                    詳細
                  </Link>
                  {!isRetired && (
                    <Link
                      href={`/admin/employees/${employee.employee_id}/edit`}
                      className={buttonClass("secondary", "sm")}
                    >
                      編集
                    </Link>
                  )}
                  {/* 自分を退職にすると、その場でログインできなくなる */}
                  {!isRetired && employee.employee_id !== me.employee_id && (
                    <Button variant="danger" size="sm" onClick={() => setRetiring(employee)}>
                      退職にする
                    </Button>
                  )}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {retiring && (
        <ConfirmDialog
          title={`${retiring.name}さんを退職にしますか`}
          description="座席の割り当てを解除し、ログインできないようにします。この画面から在籍に戻すことはできません。"
          confirmLabel="退職にする"
          isPending={isPending}
          onConfirm={() => handleRetire(retiring)}
          onClose={() => setRetiring(null)}
        />
      )}
    </div>
  );
}
