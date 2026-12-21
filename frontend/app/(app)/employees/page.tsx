import type { Metadata } from "next";
import { Suspense } from "react";
import { EmployeeSearch } from "@/components/features/employees/EmployeeSearch";
import { LoadingState } from "@/components/ui/States";

export const metadata: Metadata = { title: "社員検索" };

export default function EmployeesPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <EmployeeSearch />
    </Suspense>
  );
}
