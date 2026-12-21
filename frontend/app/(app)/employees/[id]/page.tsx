import type { Metadata } from "next";
import Link from "next/link";
import { EmployeeProfile } from "@/components/features/employees/EmployeeProfile";

export const metadata: Metadata = { title: "社員詳細" };

/** URL を直接開いたとき・再読み込みしたときの表示。一覧からは @panel 側が開く */
export default async function EmployeePage({ params }: PageProps<"/employees/[id]">) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-2xl px-3 py-5 sm:px-6">
      <Link href="/employees" className="mb-3 inline-block text-accent underline">
        社員一覧に戻る
      </Link>
      <div className="rounded-md border border-line bg-surface shadow-xs">
        <EmployeeProfile employeeId={id} />
      </div>
    </main>
  );
}
