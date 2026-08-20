/**
 * Thin fetch wrapper for the real OB Track API.
 *
 * - In dev, requests go to the relative `/api/v1` path, which vite.config.js
 *   proxies to http://13.60.233.201 server-side — the browser never talks
 *   to the real host directly, so the API's missing CORS headers don't
 *   matter. A production build (no Vite dev server in front of it) talks
 *   to the real host directly and DOES need the backend to send CORS
 *   headers (or a real reverse proxy) once this is deployed anywhere.
 * - Attaches `Authorization: Bearer <accessToken>` automatically.
 * - On a 401, tries exactly one silent refresh (via /auth/refresh) and
 *   replays the original request; if that also fails, tokens are cleared
 *   and an AUTH_EXPIRED error is thrown so callers (AuthContext) can bounce
 *   the user back to /login.
 * - Tokens are persisted to localStorage so a page refresh doesn't log you
 *   out. The API docs note the refresh token shouldn't live in localStorage
 *   in a production app — this is a dev/internal tool, so the trade-off is
 *   accepted for now, but worth revisiting before shipping externally.
 */

export const API_BASE_URL = import.meta.env.DEV ? "/api/v1" : "http://13.60.233.201/api/v1";

const ACCESS_TOKEN_KEY = "officeos_access_token";
const REFRESH_TOKEN_KEY = "officeos_refresh_token";

let accessToken = localStorage.getItem(ACCESS_TOKEN_KEY) || null;
let refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY) || null;

// Avoids firing multiple concurrent refresh calls if several requests 401
// at once — everyone awaits the same in-flight refresh.
let refreshPromise = null;

export function setTokens({ accessToken: at, refreshToken: rt }) {
  accessToken = at || null;
  refreshToken = rt || null;
  if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  else localStorage.removeItem(ACCESS_TOKEN_KEY);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  else localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function clearTokens() {
  setTokens({ accessToken: null, refreshToken: null });
}

function notifyAuthExpired() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("officeos:auth-expired"));
  }
}

export function getAccessToken() {
  return accessToken;
}

export function hasSession() {
  return !!accessToken;
}

export class ApiError extends Error {
  constructor(message, { status, code, details } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code; // "AUTH_EXPIRED" when the session couldn't be refreshed
    this.details = details;
  }
}

async function doRefresh() {
  if (!refreshToken) throw new ApiError("No refresh token available.", { code: "AUTH_EXPIRED" });
  const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) {
    clearTokens();
    notifyAuthExpired();
    throw new ApiError("Session expired. Please log in again.", { status: res.status, code: "AUTH_EXPIRED" });
  }
  const parsed = await res.json();
  const data = parsed && typeof parsed === "object" && "success" in parsed && "data" in parsed ? parsed.data : parsed;
  setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
  return data.accessToken;
}

async function parseErrorMessage(res) {
  try {
    const body = await res.clone().json();
    const message =
      body.message ||
      body.error?.message ||
      body.data?.message ||
      (typeof body.error === "string" ? body.error : undefined);
    // Nest validation errors often return an array of messages.
    return (Array.isArray(message) ? message.join(" ") : message) || `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

/**
 * @param {string} path - e.g. "/employees" (relative to API_BASE_URL)
 * @param {object} options
 * @param {string} [options.method]
 * @param {object} [options.body] - JSON body
 * @param {object} [options.query] - query params (undefined/empty values omitted)
 * @param {boolean} [options.raw] - return the raw Response instead of parsed JSON (e.g. for file downloads)
 * @param {boolean} [options._retried] - internal, used to prevent infinite refresh loops
 */
export async function apiFetch(path, { method = "GET", body, query, raw = false, _retried = false } = {}) {
  // API_BASE_URL may be relative (dev proxy) or absolute (production) — a
  // relative URL needs an explicit base for the URL constructor to work.
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
    });
  }

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const headers = { Accept: "application/json" };
  // FormData must NOT get an explicit Content-Type — the browser sets its
  // own `multipart/form-data; boundary=...` header, which is required for
  // the server to parse the parts. Only JSON bodies get this header.
  if (body !== undefined && !isFormData) headers["Content-Type"] = "application/json";
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(url.toString(), {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  if (res.status === 401 && !_retried) {
    try {
      await (refreshPromise ||= doRefresh().finally(() => {
        refreshPromise = null;
      }));
      return apiFetch(path, { method, body, query, raw, _retried: true });
    } catch (err) {
      throw err instanceof ApiError ? err : new ApiError("Session expired. Please log in again.", { code: "AUTH_EXPIRED" });
    }
  }

  if (!res.ok) {
    const message = await parseErrorMessage(res);
    throw new ApiError(message, { status: res.status });
  }

  if (raw) return res;
  if (res.status === 204) return null;

  const text = await res.text();
  const parsed = text ? JSON.parse(text) : null;

  // Every success response is wrapped in a { success, data, timestamp }
  // envelope by the API — unwrap it here so every caller just gets the
  // actual payload, same as if the schema had documented it directly.
  if (parsed && typeof parsed === "object" && "success" in parsed && "data" in parsed) {
    return parsed.data;
  }
  return parsed;
}
