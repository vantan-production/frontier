import type { ChangeRequestStatus, Proficiency } from "@/types/api";

/** 区分値の表示名。値の意味は API設計仕様書「共通の値定義」による */
export const PROFICIENCY_LABEL: Record<Proficiency, string> = {
  1: "初級",
  2: "中級",
  3: "上級",
};

export const CHANGE_REQUEST_STATUS_LABEL: Record<ChangeRequestStatus, string> = {
  0: "審査中",
  1: "承認済み",
  2: "却下",
};
