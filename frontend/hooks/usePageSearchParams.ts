"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";

/**
 * 画面自身の URL のクエリを読む。
 *
 * 社員詳細をパネルで重ねると URL は /employees/[id] に変わるが、下の画面は残る。
 * そのまま useSearchParams を使うと絞り込みや選択中のフロアが消えるため、
 * 別の URL を指している間は最後のクエリを返す。
 */
export function usePageSearchParams(pagePath: string) {
  const isCurrentPage = usePathname() === pagePath;
  const searchParams = useSearchParams();
  const [lastParams, setLastParams] = useState(searchParams);

  if (!isCurrentPage) return lastParams;
  if (lastParams.toString() !== searchParams.toString()) setLastParams(searchParams);
  return searchParams;
}
