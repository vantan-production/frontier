import { apiFetch } from "./api";

/** 認証ヘッダーが必要なためリンクでは落とせない。取得してからブラウザに保存させる */
export async function downloadCsv(path: string, fallbackName: string) {
  const response = await apiFetch(path);
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const fileName = /filename="([^"]+)"/.exec(disposition)?.[1] ?? fallbackName;

  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
