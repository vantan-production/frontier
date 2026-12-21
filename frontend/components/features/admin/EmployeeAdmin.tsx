"use client";

import { Download, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Button, buttonClass } from "@/components/ui/Button";
import { CONTROL_CLASS } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { useAction } from "@/hooks/useAction";
import { usePageSearchParams } from "@/hooks/usePageSearchParams";
import { useApi } from "@/hooks/useQuery";
import { downloadCsv } from "@/lib/download";
import { toQueryString } from "@/lib/navigation";
import type { EmployeeListItem } from "@/types/api";
import { CsvImport } from "./CsvImport";
import { EmployeeTable } from "./EmployeeTable";

export function EmployeeAdmin() {
  const router = useRouter();
  const searchParams = usePageSearchParams("/admin");
  const keyword = searchParams.get("keyword") ?? "";
  const status = searchParams.get("status") === "0" ? "0" : "1";
  const page = searchParams.get("page") ?? "1";

  const { data, error, reload } = useApi<EmployeeListItem[]>(
    `/employees${toQueryString({ keyword, status, page })}`,
  );
  const { run: handleExport, isPending: isExporting } = useAction(() =>
    downloadCsv(`/employees/export${toQueryString({ keyword, status })}`, "employees.csv"),
  );

  function handleFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    router.push(
      `/admin${toQueryString({
        keyword: String(form.get("keyword")).trim(),
        status: form.get("status") === "0" ? "0" : null,
      })}`,
    );
  }

  return (
    <>
      <PageHeader
        title="社員情報管理"
        description="人事・管理者向けの画面です"
        actions={
          <>
            <Button onClick={() => handleExport()} disabled={isExporting}>
              <Download size={15} aria-hidden />
              {isExporting ? "出力しています…" : "表示中の条件でCSV出力"}
            </Button>
            <Link href="/admin/employees/new" className={buttonClass("primary")}>
              <UserPlus size={15} aria-hidden />
              社員を追加
            </Link>
          </>
        }
      />
      <CsvImport onCompleted={reload} />
      <form
        key={`${keyword}-${status}`}
        role="search"
        onSubmit={handleFilter}
        className="my-4 flex flex-wrap items-center gap-2"
      >
        <input
          type="search"
          name="keyword"
          aria-label="社員を絞り込む"
          placeholder="氏名・趣味・自己PR"
          defaultValue={keyword}
          className={`${CONTROL_CLASS} max-w-64`}
        />
        <select
          name="status"
          aria-label="在籍状況"
          defaultValue={status}
          className={`${CONTROL_CLASS} max-w-28`}
        >
          <option value="1">在籍</option>
          <option value="0">退職</option>
        </select>
        <Button type="submit">絞り込む</Button>
        {data?.meta && <p className="text-ink-muted">{data.meta.total_count}名</p>}
      </form>
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data ? (
        <LoadingState />
      ) : data.data.length === 0 ? (
        <EmptyState>条件に合う社員が見つかりませんでした。</EmptyState>
      ) : (
        <EmployeeTable employees={data.data} isRetired={status === "0"} onChanged={reload} />
      )}
      {data?.meta && (
        <Pagination
          meta={data.meta}
          hrefFor={(next) =>
            `/admin${toQueryString({ keyword, status: status === "0" ? "0" : null, page: next })}`
          }
        />
      )}
    </>
  );
}
