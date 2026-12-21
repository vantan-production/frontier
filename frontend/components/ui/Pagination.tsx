import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { PageMeta } from "@/types/api";

const ITEM_CLASS =
  "flex size-11 items-center justify-center rounded-sm border transition-colors duration-150 sm:size-9";
const LINK_CLASS = "border-line-strong bg-surface text-ink-sub hover:border-accent hover:text-accent";

/** 現在のページの前後1つと、先頭・末尾を出す。飛んだ所は null(省略記号)にする */
function visiblePages(current: number, total: number) {
  const pages = [...new Set([1, current - 1, current, current + 1, total])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  return pages.flatMap((page, index) =>
    index > 0 && page - pages[index - 1] > 1 ? [null, page] : [page],
  );
}

type Props = { meta: PageMeta; hrefFor: (page: number) => string };

export function Pagination({ meta, hrefFor }: Props) {
  const { page: current, total_pages: total } = meta;
  if (total <= 1) return null;

  return (
    <nav aria-label="ページ送り" className="mt-5 flex justify-center gap-1">
      {current > 1 && (
        <Link href={hrefFor(current - 1)} aria-label="前のページ" className={cn(ITEM_CLASS, LINK_CLASS)}>
          <ChevronLeft size={16} aria-hidden />
        </Link>
      )}
      {visiblePages(current, total).map((page, index, pages) =>
        page === null ? (
          <span key={`gap-after-${pages[index - 1]}`} className="flex w-6 items-center justify-center text-ink-muted">
            …
          </span>
        ) : (
          <Link
            key={page}
            href={hrefFor(page)}
            aria-label={`${page}ページ目`}
            aria-current={page === current ? "page" : undefined}
            className={cn(ITEM_CLASS, page === current ? "border-accent bg-accent text-white" : LINK_CLASS)}
          >
            {page}
          </Link>
        ),
      )}
      {current < total && (
        <Link href={hrefFor(current + 1)} aria-label="次のページ" className={cn(ITEM_CLASS, LINK_CLASS)}>
          <ChevronRight size={16} aria-hidden />
        </Link>
      )}
    </nav>
  );
}
