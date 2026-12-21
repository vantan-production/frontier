import { toQueryString } from "@/lib/navigation";

/** 検索条件は URL のクエリを正とする。再読み込みや共有をしても同じ結果になる */
export const FILTER_KEYS = [
  "keyword",
  "department_id",
  "position_id",
  "employment_type_id",
  "site_id",
  "floor_id",
  "skill_id",
  "skill_match",
  "certification_id",
  "project_id",
  "sort",
] as const;

export type SearchFilters = Record<(typeof FILTER_KEYS)[number], string>;

export function readFilters(params: URLSearchParams): SearchFilters {
  return Object.fromEntries(
    FILTER_KEYS.map((key) => [key, params.get(key) ?? ""]),
  ) as SearchFilters;
}

export function employeesHref(filters: SearchFilters, page = 1) {
  return `/employees${toQueryString({ ...filters, page: page > 1 ? page : null })}`;
}
