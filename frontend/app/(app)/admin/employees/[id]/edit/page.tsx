import type { Metadata } from "next";
import { EmployeeEdit } from "@/components/features/admin/EmployeeEdit";

export const metadata: Metadata = { title: "社員情報の編集" };

export default async function EditEmployeePage({
  params,
}: PageProps<"/admin/employees/[id]/edit">) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-4xl px-3 py-5 sm:px-6">
      <EmployeeEdit employeeId={id} />
    </main>
  );
}
