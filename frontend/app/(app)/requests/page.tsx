import type { Metadata } from "next";
import { Suspense } from "react";
import { RequestBoard } from "@/components/features/requests/RequestBoard";
import { LoadingState } from "@/components/ui/States";

export const metadata: Metadata = { title: "基本情報変更申請" };

export default function RequestsPage() {
  return (
    <main className="px-3 py-5 sm:px-6">
      <Suspense fallback={<LoadingState />}>
        <RequestBoard />
      </Suspense>
    </main>
  );
}
