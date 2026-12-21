import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-xl font-bold">ページが見つかりません</h1>
      <p className="text-ink-sub">URLが間違っているか、ページが移動した可能性があります。</p>
      <Link href="/employees" className={buttonClass("primary")}>
        社員検索に戻る
      </Link>
    </main>
  );
}
