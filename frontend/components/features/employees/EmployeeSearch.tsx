"use client";

import { LayoutGrid, List, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { usePageSearchParams } from "@/hooks/usePageSearchParams";
import { useApi } from "@/hooks/useQuery";
import { cn } from "@/lib/cn";
import { toQueryString } from "@/lib/navigation";
import type { EmployeeListItem, Site } from "@/types/api";
import { EmployeeCard, EmployeeRow } from "./EmployeeItems";
import { EmployeeStats } from "./EmployeeStats";
import { SearchFilterForm } from "./SearchFilterForm";
import { employeesHref, readFilters, type SearchFilters } from "./searchParams";

type View = "grid" | "list";

export function EmployeeSearch() {
  const router = useRouter();
  const searchParams = usePageSearchParams("/employees");
  const filters = readFilters(searchParams);
  const page = searchParams.get("page") ?? "1";
  const [view, setView] = useState<View>("grid");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data, error, reload } = useApi<EmployeeListItem[]>(
    `/employees${toQueryString({ ...filters, page })}`,
  );

  function handleApply(next: SearchFilters) {
    setIsFilterOpen(false);
    router.push(employeesHref(next));
  }

  // URL が変わったら(ヘッダーの検索や戻る操作でも)フォームを作り直して条件を合わせる
  const filterForm = (
    <SearchFilterForm
      key={JSON.stringify(filters)}
      initialFilters={filters}
      onApply={handleApply}
    />
  );

  return (
    <div className="flex">
      <aside
        aria-label="絞り込み"
        className="sticky top-nav hidden h-[calc(100dvh-var(--spacing-nav))] w-68 shrink-0 overflow-y-auto border-r border-line bg-surface p-4 lg:block"
      >
        {filterForm}
      </aside>

      <main className="min-w-0 flex-1 px-3 py-5 sm:px-6">
        <EmployeeStats />
        <SiteTabs filters={filters} />
        <PageHeader
          title="社員一覧"
          description={
            data?.meta && (
              <>
                条件に合う社員 <strong className="text-ink">{data.meta.total_count}名</strong>
              </>
            )
          }
          actions={
            <>
              <Button className="lg:hidden" onClick={() => setIsFilterOpen(true)}>
                <SlidersHorizontal size={15} aria-hidden />
                絞り込み
              </Button>
              <ViewToggle view={view} onChange={setView} />
            </>
          }
        />
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <LoadingState label="社員を検索しています" />
        ) : data.data.length === 0 ? (
          <EmptyState>
            <p>条件に合う社員が見つかりませんでした。</p>
            <Link href="/employees" className="mt-2 inline-block text-accent underline">
              条件をリセットする
            </Link>
          </EmptyState>
        ) : (
          <EmployeeResults employees={data.data} view={view} />
        )}
        {data?.meta && (
          <Pagination meta={data.meta} hrefFor={(next) => employeesHref(filters, next)} />
        )}
      </main>

      {isFilterOpen && (
        <Modal label="絞り込み" placement="bottom" onClose={() => setIsFilterOpen(false)}>
          {filterForm}
        </Modal>
      )}
    </div>
  );
}

function EmployeeResults({ employees, view }: { employees: EmployeeListItem[]; view: View }) {
  if (view === "list") {
    return (
      <ul className="flex flex-col gap-2">
        {employees.map((employee) => (
          <li key={employee.employee_id}>
            <EmployeeRow employee={employee} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 xl:grid-cols-4 2xl:grid-cols-6">
      {employees.map((employee) => (
        <li key={employee.employee_id}>
          <EmployeeCard employee={employee} />
        </li>
      ))}
    </ul>
  );
}

function SiteTabs({ filters }: { filters: SearchFilters }) {
  const { data } = useApi<Site[]>("/sites");
  const tabs = [
    { id: "", label: "全社員" },
    ...(data?.data ?? []).map((site) => ({ id: String(site.site_id), label: site.site_name })),
  ];

  return (
    <nav aria-label="拠点" className="mb-4 flex overflow-x-auto border-b border-line">
      {tabs.map((tab) => {
        const isActive = filters.site_id === tab.id;
        return (
          <Link
            key={tab.id}
            // 別の拠点のフロアが条件に残ると必ず0件になるため、フロアは外す
            href={employeesHref({ ...filters, site_id: tab.id, floor_id: "" })}
            aria-current={isActive ? "true" : undefined}
            className={cn(
              "flex min-h-11 items-center border-b-2 px-4 whitespace-nowrap transition-colors duration-150",
              isActive
                ? "border-accent font-medium text-accent"
                : "border-transparent text-ink-muted hover:text-ink",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

function ViewToggle({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  const options = [
    { value: "grid", label: "カード表示", icon: LayoutGrid },
    { value: "list", label: "リスト表示", icon: List },
  ] as const;

  return (
    <div role="group" aria-label="表示形式" className="flex rounded-sm border border-line-strong bg-surface">
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          aria-pressed={view === value}
          onClick={() => onChange(value)}
          className={cn(
            "flex size-11 items-center justify-center rounded-sm transition-colors duration-150 sm:size-9",
            view === value ? "bg-accent text-white" : "text-ink-muted hover:text-ink",
          )}
        >
          <Icon size={16} aria-hidden />
        </button>
      ))}
    </div>
  );
}
