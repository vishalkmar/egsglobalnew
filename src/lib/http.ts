/**
 * Single way to call our API from the browser.
 *  - Auth is ONLY in httpOnly cookies set by the server (nothing in localStorage).
 *  - Every request sends X-Requested-With (the server's CSRF guard requires it).
 *  - On 401 it refreshes the session once (rotating refresh token) and retries.
 */
export const API_BASE: string = import.meta.env.VITE_API_URL;

type Scope = "user" | "admin";

const scopeOf = (path: string): Scope => (/^\/(secureadmin|auth\/admin|courier\/admin)/.test(path) ? "admin" : "user");

const refreshing: Partial<Record<Scope, Promise<boolean>>> = {};

export function refreshSession(scope: Scope): Promise<boolean> {
  if (!refreshing[scope]) {
    refreshing[scope] = fetch(`${API_BASE}/auth/${scope}/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    })
      .then((r) => r.ok)
      .catch(() => false)
      .finally(() => {
        setTimeout(() => delete refreshing[scope], 0);
      });
  }
  return refreshing[scope]!;
}

const NO_REFRESH = /^\/auth\/(user|admin)\/(refresh|login|send-otp|verify-otp|complete-profile|logout)/;

export async function apiFetch(path: string, init: RequestInit = {}, retried = false): Promise<Response> {
  const headers = new Headers(init.headers || {});
  headers.set("X-Requested-With", "XMLHttpRequest");
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers, credentials: "include" });
  if (res.status === 401 && !retried && !NO_REFRESH.test(path)) {
    if (await refreshSession(scopeOf(path))) return apiFetch(path, init, true);
  }
  return res;
}

/** JSON helper: throws Error(message) on failure; err.status holds the HTTP status */
export async function apiJson<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await apiFetch(path, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false) {
    const err: any = new Error(data?.message || "Request failed. Please try again.");
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export const postJson = <T = any>(path: string, body: unknown) =>
  apiJson<T>(path, { method: "POST", body: JSON.stringify(body ?? {}) });

/* ---------------- user session helpers ---------------- */

export type SessionUser = { id: string; email: string; name: string; phone: string };

let currentUser: Promise<SessionUser | null> | null = null;

/** Logged-in user from the server (cached per page load). null when not logged in. */
export function getCurrentUser(force = false): Promise<SessionUser | null> {
  if (!currentUser || force) {
    currentUser = apiFetch("/auth/user/me")
      .then(async (r) => (r.ok ? ((await r.json())?.user as SessionUser) || null : null))
      .catch(() => null);
  }
  return currentUser;
}

export async function logoutUser() {
  try {
    await apiFetch("/auth/user/logout", { method: "POST" });
  } catch {
    // ignore
  }
  currentUser = Promise.resolve(null);
  // remove anything older versions of the app stored
  ["authToken", "token", "user"].forEach((k) => localStorage.removeItem(k));
  sessionStorage.removeItem("token");
}

/** Redirects to login keeping the current page as "next" */
export function goToLogin() {
  const next = encodeURIComponent(window.location.pathname + window.location.search);
  window.location.href = `/user/login?next=${next}`;
}
