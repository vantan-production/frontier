import type { Metadata } from "next";
import { EmployeeCreate } from "@/components/features/admin/EmployeeCreate";

export const metadata: Metadata = { title: "社員を追加" };

export default function NewEmployeePage() {
  return (
    <main className="mx-auto max-w-4xl px-3 py-5 sm:px-6">
      <EmployeeCreate />
    </main>
  );
}
