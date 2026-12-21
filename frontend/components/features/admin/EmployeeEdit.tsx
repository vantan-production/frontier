"use client";

import Link from "next/link";
import { useMe } from "@/components/features/auth/AuthProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useMasters } from "@/hooks/useMasters";
import { useApi } from "@/hooks/useQuery";
import { apiSend } from "@/lib/api";
import type { EmployeeDetail } from "@/types/api";
import { CertificationEditor } from "./CertificationEditor";
import { toFormValues, toRequestBody, type EmployeeFormValues } from "./employeeFormValues";
import { EmployeeForm } from "./EmployeeForm";
import { ProjectEditor } from "./ProjectEditor";
import { SkillEditor } from "./SkillEditor";

export function EmployeeEdit({ employeeId }: { employeeId: string }) {
  const { me, reload: reloadMe } = useMe();
  const showToast = useToast();
  const masters = useMasters();
  const detail = useApi<EmployeeDetail>(`/employees/${encodeURIComponent(employeeId)}`);
  const employee = detail.data?.data;

  function handleChanged() {
    detail.reload();
    if (employee?.employee_id === me.employee_id) reloadMe();
  }

  async function handleSubmit(values: EmployeeFormValues) {
    await apiSend("PUT", `/employees/${employee?.employee_id}`, toRequestBody(values));
    showToast("社員情報を保存しました");
    handleChanged();
  }

  // 読み直しに失敗しただけなら、入力中のフォームを残すためにエラー画面へ切り替えない
  const error = (employee ? null : detail.error) ?? (masters.data ? null : masters.error);
  return (
    <>
      <Link href="/admin" className="mb-3 inline-block text-accent underline">
        社員情報管理に戻る
      </Link>
      <PageHeader title={employee ? `${employee.name}さんの情報を編集` : "社員情報の編集"} />
      {error ? (
        <ErrorState
          error={error}
          onRetry={() => {
            detail.reload();
            masters.reload();
          }}
        />
      ) : !employee || !masters.data ? (
        <LoadingState />
      ) : employee.status === 0 ? (
        <EmptyState>退職した社員の情報は編集できません。</EmptyState>
      ) : (
        <div className="flex flex-col gap-4">
          <EmployeeForm
            key={employee.employee_id}
            initial={toFormValues(employee)}
            masters={masters.data}
            employeeId={employee.employee_id}
            submitLabel="基本情報を保存する"
            onSubmit={handleSubmit}
          />
          <SkillEditor employee={employee} masters={masters.data} onChanged={handleChanged} />
          <CertificationEditor
            employee={employee}
            masters={masters.data}
            onChanged={handleChanged}
          />
          <ProjectEditor employee={employee} masters={masters.data} onChanged={handleChanged} />
        </div>
      )}
    </>
  );
}
