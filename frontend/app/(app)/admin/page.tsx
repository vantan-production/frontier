import type { Metadata } from "next";
import { Suspense } from "react";
import { EmployeeAdmin } from "@/components/features/admin/EmployeeAdmin";
import { LoadingState } from "@/components/ui/States";

export const metadata: Metadata = { title: "社員情報管理" };

export default function AdminPage() {
  return (
    <main className="px-3 py-5 sm:px-6">
      <Suspense fallback={<LoadingState />}>
        <EmployeeAdmin />
      </Suspense>
    </main>
  );
}
