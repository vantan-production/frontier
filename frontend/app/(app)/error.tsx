"use client";

import { Button } from "@/components/ui/Button";

export default function AppError({ retry }: { retry: () => void }) {
  return (
    <main role="alert" className="flex flex-col items-center gap-4 px-4 py-20 text-center">
      <h1 className="text-xl font-bold">画面を表示できませんでした</h1>
      <Button variant="primary" onClick={() => retry()}>
        もう一度表示する
      </Button>
    </main>
  );
}
