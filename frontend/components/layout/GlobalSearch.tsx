"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { toQueryString } from "@/lib/navigation";

export function GlobalSearch() {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keyword = String(new FormData(event.currentTarget).get("keyword")).trim();
    router.push(`/employees${toQueryString({ keyword })}`);
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative min-w-0 flex-1 lg:max-w-sm">
      <Search
        size={15}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-nav-muted"
      />
      <input
        type="search"
        name="keyword"
        aria-label="社員を検索"
        placeholder="氏名などで検索"
        className="h-11 w-full rounded-sm border border-nav-raised bg-nav-raised pr-3 pl-9 text-base text-nav-ink placeholder:text-nav-muted sm:h-9 sm:text-sm"
      />
    </form>
  );
}
