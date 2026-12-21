import type { Metadata } from "next";
import { Suspense } from "react";
import { FloorMap } from "@/components/features/floor-map/FloorMap";
import { LoadingState } from "@/components/ui/States";

export const metadata: Metadata = { title: "フロアマップ" };

export default function FloorMapPage() {
  return (
    <main className="px-3 py-5 sm:px-6">
      <Suspense fallback={<LoadingState />}>
        <FloorMap />
      </Suspense>
    </main>
  );
}
