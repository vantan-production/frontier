const dateFormat = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "long",
  timeZone: "Asia/Tokyo",
});
const dateTimeFormat = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Tokyo",
});

/** YYYY-MM-DD または ISO8601 を「2026年4月1日」にする */
export function formatDate(value: string) {
  return dateFormat.format(new Date(value));
}

export function formatDateTime(value: string) {
  return dateTimeFormat.format(new Date(value));
}

/** 「2024年4月 〜 継続中」のような期間表示。両方未登録なら null */
export function formatPeriod(start: string | null, end: string | null) {
  if (!start && !end) return null;
  return `${start ? formatDate(start) : "開始日未登録"} 〜 ${end ? formatDate(end) : "継続中"}`;
}

/** 氏名から最大2文字の頭文字を作る(例: 山田 太郎 → 山太) */
export function toInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] ?? "")
    .join("");
}
