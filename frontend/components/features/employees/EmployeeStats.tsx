"use client";

import { useApi } from "@/hooks/useQuery";
import type { Department, EmployeeListItem, Site, ThanksMessage } from "@/types/api";

/** 集計用の API は無いため、一覧の件数から求めている */
export function EmployeeStats() {
  const employees = useApi<EmployeeListItem[]>("/employees?per_page=1");
  const departments = useApi<Department[]>("/departments");
  const sites = useApi<Site[]>("/sites");
  const thanks = useApi<ThanksMessage[]>("/thanks-messages?per_page=1");

  const stats = [
    { label: "在籍社員", value: employees.data?.meta?.total_count, unit: "名" },
    { label: "部署", value: departments.data?.data.length, unit: "" },
    { label: "拠点", value: sites.data?.data.length, unit: "" },
    { label: "これまでのサンクス", value: thanks.data?.meta?.total_count, unit: "件" },
  ];

  return (
    <dl className="mb-4 grid grid-cols-2 gap-2 rounded-md border border-line bg-surface px-4 py-3 shadow-xs sm:grid-cols-4">
      {stats.map(({ label, value, unit }) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-xs text-ink-muted">{label}</dt>
          <dd>
            <span className="font-mono text-2xl leading-tight">{value ?? "–"}</span>
            <span className="ml-1 text-xs text-ink-muted">{unit}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
