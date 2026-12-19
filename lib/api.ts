import { API_URL } from "./constants";
import { authClient, getApiToken } from "./auth-client";

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.status = status;
    this.code = body.code;
    this.details = body.details;
  }
}

interface Envelope<T> {
  success: boolean;
  data?: T;
  error?: ApiErrorBody;
}

async function parseEnvelope<T>(res: Response): Promise<T> {
  const body = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (!res.ok || !body?.success) {
    throw new ApiError(res.status, body?.error ?? { code: "INTERNAL_ERROR", message: "Request failed" });
  }
  return body.data as T;
}

/**
 * Browser → Express with Bearer JWT (from BetterAuth JWT plugin).
 * 401 → retry once with a fresh token; still 401 → sign out + bounce to login.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const doFetch = async (token: string | null) => {
    const headers = new Headers(init.headers);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (init.body && typeof init.body === "string" && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    return fetch(`${API_URL}/api${path}`, { ...init, headers });
  };

  const token = await getApiToken();
  const hadToken = Boolean(token);
  let res = await doFetch(token);

  // Retry once per call. A module-level flag would let concurrent 401s skip each
  // other's retry and sign the user out while a fresh token is still obtainable.
  if (res.status === 401 && hadToken) {
    res = await doFetch(await getApiToken());
  }

  if (res.status !== 401) return parseEnvelope<T>(res);

  // Guests hitting auth-only endpoints get a clean 401 error — never a bounce to /login.
  if (!hadToken) {
    throw new ApiError(401, { code: "UNAUTHORIZED", message: "Please sign in to continue." });
  }

  await authClient.signOut().catch(() => undefined);
  if (typeof window !== "undefined") {
    const redirect = encodeURIComponent(window.location.pathname + window.location.search);
    // Full reload intentionally resets all client caches after sign-out.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/login?redirect=${redirect}`);
  }
  throw new ApiError(401, { code: "UNAUTHORIZED", message: "Your session expired. Please sign in again." });
}

export const api = {
  get: <T>(path: string) => apiFetch<T>(path),
  post: <T>(path: string, body?: unknown) =>
    apiFetch<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown) =>
    apiFetch<T>(path, { method: "PATCH", body: body === undefined ? undefined : JSON.stringify(body) }),
  delete: <T>(path: string) => apiFetch<T>(path, { method: "DELETE" }),
};

/** Unauthenticated fetch for RSC/public pages. Returns null on any failure. */
export async function serverFetch<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}/api${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    const body = (await res.json()) as Envelope<T>;
    return body.success ? (body.data ?? null) : null;
  } catch {
    return null;
  }
}

export function friendlyError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.code === "ACCOUNT_BANNED") return "This account has been banned. Contact support if you think this is a mistake.";
    if (err.code === "SELLER_NOT_APPROVED") return "Your seller account is not approved yet.";
    if (err.code === "VALIDATION_ERROR") {
      const details = err.details as { path?: string; message?: string }[] | undefined;
      if (Array.isArray(details) && details[0]?.message) return details[0].message;
      return err.message;
    }
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong. Please try again.";
}
