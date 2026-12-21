import type { LoginResponse, PageMeta, RefreshResponse } from "@/types/api";
import { clearSession, readSession, saveSession, type Session } from "./session";

const API_BASE = "/api/v1";
/** 通信中に期限が切れないよう、この時間だけ早めに再発行する */
const REFRESH_MARGIN_MS = 30_000;

export type FieldError = { field: string; reason: string };
export type ApiResult<T> = { data: T; meta?: PageMeta };

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: FieldError[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function toErrorMessage(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : "予期しないエラーが発生しました。画面を再読み込みしてください";
}

async function toApiError(response: Response) {
  const body: unknown = await response.json().catch(() => null);
  const error = (body as { error?: Partial<ApiError> } | null)?.error;
  if (error?.code && error.message) {
    return new ApiError(
      response.status,
      error.code,
      error.message,
      error.details ?? [],
    );
  }
  // 中継先のバックエンドが落ちていると、共通形式ではない 500 が返る
  return new ApiError(
    response.status,
    "UNEXPECTED_RESPONSE",
    "サーバーに接続できませんでした。時間をおいてもう一度お試しください",
  );
}

async function send(path: string, init: RequestInit) {
  try {
    return await fetch(`${API_BASE}${path}`, { ...init, cache: "no-store" });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "通信できませんでした。ネットワーク接続を確認してください",
    );
  }
}

let refreshing: Promise<Session | null> | null = null;

/** アクセストークンを再発行する。同時に呼ばれても通信は1回にまとめる */
function refreshSession(): Promise<Session | null> {
  refreshing ??= requestRefresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function requestRefresh(): Promise<Session | null> {
  const current = readSession();
  if (!current) return null;

  const response = await send("/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: current.refreshToken }),
  });
  // 待っている間にログアウトや再ログインをした場合、その結果を上書きしない
  if (readSession()?.refreshToken !== current.refreshToken) return readSession();

  if (response.status === 401) {
    clearSession();
    return null;
  }
  if (!response.ok) throw await toApiError(response);

  const body: RefreshResponse = await response.json();
  const next: Session = {
    accessToken: body.access_token,
    refreshToken: current.refreshToken,
    expiresAt: Date.now() + body.expires_in * 1000,
  };
  saveSession(next);
  return next;
}

function withToken(init: RequestInit, session: Session): RequestInit {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${session.accessToken}`);
  return { ...init, headers };
}

function sessionExpired() {
  return new ApiError(
    401,
    "UNAUTHORIZED",
    "ログインの有効期限が切れました。もう一度ログインしてください",
  );
}

/**
 * 認証付きで API を呼ぶ。期限切れなら再発行して1回だけやり直す。
 *
 * セッションが無いときは送信しない。バックエンドは現在、多くの API を
 * 未認証でも通すため、黙って匿名の結果を表示してしまうのを防ぐ。
 */
export async function apiFetch(path: string, init: RequestInit = {}) {
  let session = readSession();
  if (session && session.expiresAt - REFRESH_MARGIN_MS < Date.now()) {
    const expired = session;
    session = await refreshSession();
    if (session?.refreshToken !== expired.refreshToken) throw sessionExpired();
  }
  if (!session) throw sessionExpired();
  // 通信中に別の人がログインし直しても、前の人の操作をその人として送らないための目印
  const loginKey = session.refreshToken;

  let response = await send(path, withToken(init, session));
  if (response.status === 401) {
    // 他の呼び出しが再発行済みなら、その新しいトークンを使う
    const latest = readSession();
    const renewed =
      latest && latest.accessToken !== session.accessToken
        ? latest
        : await refreshSession();
    if (renewed?.refreshToken !== loginKey) throw sessionExpired();
    response = await send(path, withToken(init, renewed));
    if (response.status === 401) {
      if (readSession()?.refreshToken === loginKey) clearSession();
      throw sessionExpired();
    }
  }
  if (!response.ok) throw await toApiError(response);
  return response;
}

export async function apiGet<T>(path: string, signal?: AbortSignal) {
  const response = await apiFetch(path, { signal });
  return (await response.json()) as ApiResult<T>;
}

/** JSON を送る。204 のときは undefined を返す */
export async function apiSend<T = undefined>(
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await apiFetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return undefined as T;
  return ((await response.json()) as ApiResult<T>).data;
}

async function postPublic(path: string, body: unknown) {
  const response = await send(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw await toApiError(response);
  return response;
}

export async function login(email: string, password: string) {
  const response = await postPublic("/auth/login", { email, password });
  const body: LoginResponse = await response.json();
  saveSession({
    accessToken: body.access_token,
    refreshToken: body.refresh_token,
    expiresAt: Date.now() + body.expires_in * 1000,
  });
}

export async function createAccount(body: {
  employee_code: string;
  email: string;
  password: string;
}) {
  await postPublic("/accounts", body);
}

/** サーバー側のトークンを失効させる。通信に失敗しても、この端末からは必ず消す */
export async function logout() {
  try {
    await apiFetch("/auth/logout", { method: "POST" });
  } finally {
    clearSession();
  }
}
