/** 入力検証。条件と文言はバックエンドの DTO に合わせている。問題がなければ undefined を返す */
export function requireValue(value: string, message: string) {
  return value.trim() ? undefined : message;
}

export function maxLength(value: string, max: number, label: string) {
  return value.length > max ? `${label}は${max}文字以内で入力してください` : undefined;
}

export function validateEmail(value: string) {
  if (!value.trim()) return "メールアドレスを入力してください";
  return /^\S+@\S+$/.test(value)
    ? undefined
    : "メールアドレスの形式が正しくありません";
}

export function validateNewPassword(value: string) {
  if (!value) return "パスワードを入力してください";
  if (value.length < 8 || value.length > 72) return "8文字以上72文字以下で入力してください";
  if (!/[A-Za-z]/.test(value)) return "英字を含めてください";
  if (!/[0-9]/.test(value)) return "数字を含めてください";
  return undefined;
}
