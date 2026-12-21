"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useMasters } from "@/hooks/useMasters";
import { apiSend } from "@/lib/api";
import type { EmployeeDetail } from "@/types/api";
import { EMPTY_EMPLOYEE, toRequestBody, type EmployeeFormValues } from "./employeeFormValues";
import { EmployeeForm } from "./EmployeeForm";

export function EmployeeCreate() {
  const router = useRouter();
  const showToast = useToast();
  const masters = useMasters();

  async function handleSubmit(values: EmployeeFormValues) {
    const created = await apiSend<EmployeeDetail>("POST", "/employees", toRequestBody(values));
    showToast(`${created.name}さんを追加しました`);
    router.push(`/admin/employees/${created.employee_id}/edit`);
  }

  return (
    <>
      <Link href="/admin" className="mb-3 inline-block text-accent underline">
        社員情報管理に戻る
      </Link>
      <PageHeader
        title="社員を追加"
        description="追加したあと、続けてスキル・資格・担当プロジェクトを登録できます"
      />
      {masters.error ? (
        <ErrorState error={masters.error} onRetry={masters.reload} />
      ) : !masters.data ? (
        <LoadingState />
      ) : (
        <EmployeeForm
          initial={EMPTY_EMPLOYEE}
          masters={masters.data}
          submitLabel="社員を追加する"
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}
