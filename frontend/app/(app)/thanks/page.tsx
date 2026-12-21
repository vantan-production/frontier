import type { Metadata } from "next";
import { Suspense } from "react";
import { ThanksBoard } from "@/components/features/thanks/ThanksBoard";
import { LoadingState } from "@/components/ui/States";

export const metadata: Metadata = { title: "サンクスメッセージ" };

export default function ThanksPage() {
  return (
    <main className="px-3 py-5 sm:px-6">
      <Suspense fallback={<LoadingState />}>
        <ThanksBoard />
      </Suspense>
    </main>
  );
}
