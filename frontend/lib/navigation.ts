/** ログイン後の戻り先。外部サイトへ飛ばされないよう、同じサイト内のパスだけを許す */
export function toSafePath(next: string | null) {
  const fallback = "/employees";
  if (!next) return fallback;
  try {
    const url = new URL(next, window.location.origin);
    if (url.origin !== window.location.origin) return fallback;
    return `${url.pathname}${url.search}`;
  } catch {
    return fallback;
  }
}

/** 空の値を除いてクエリ文字列を作る。値が無ければ空文字を返す */
export function toQueryString(params: Record<string, string | number | null | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}
