/**
 * Compatibility layer for pages ported over from the OfficeOS UI redesign.
 *
 * IMPORTANT: this file does NOT talk to the backend on its own — every call
 * below is forwarded to `services/apiClient.js`'s `apiFetch`, the same
 * client already used by AuthContext.jsx and services/employeesApi.js for
 * the rest of the app. That means:
 *   - one shared token store / refresh flow (no duplicate login state)
 *   - the same http://13.205.21.213/api/v1 backend, same dev proxy
 *   - a 401 here triggers the same "officeos:auth-expired" bounce-to-login
 *     as everywhere else in the app
 *
 * All paths below were originally verified against the real Swagger docs
 * on 2026-08-19 (then hosted at 13.60.233.201) — see route comments.
 * Backend moved to http://13.205.21.213 on 2026-09-09; same API, same
 * paths, confirmed against the Swagger docs at that address.
 */

import { apiFetch } from "../services/apiClient.js";

// ---------------------------------------------------------------------------
// Generic helpers
// ---------------------------------------------------------------------------

/** Legacy shape some ported pages call directly instead of apiFetch. */
export async function apiRequest(path, options = {}) {
  const { method = "GET", body, ...rest } = options;
  return apiFetch(path, { method, body, ...rest });
}

/** Streams a file response (xlsx/receipt) to disk. */
export function downloadBlob(result, filename) {
  const blob = result?.blob ?? result;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function fetchBlob(path) {
  const res = await apiFetch(path, { raw: true });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  const blob = await res.blob();
  return { blob, truncated: res.headers.get("X-Export-Truncated") === "true" };
}

// ---------------------------------------------------------------------------
// Admin / Auth / Users — https://13.205.21.213/api/docs (Admin, Auth, Users tags)
// ---------------------------------------------------------------------------

export const api = {
  // Auth — Login.jsx/AuthContext already call apiFetch directly for these;
  // kept here only in case a ported page still reaches for api.*.
  profile: () => apiFetch("/auth/profile"),

  // Users — /api/v1/users*
  users: (query = "") => apiFetch(`/users${query ? `?${query}` : ""}`),
  user: (id) => apiFetch(`/users/${id}`),
  createUser: (body) => apiFetch("/users", { method: "POST", body }),
  updateUser: (id, body) => apiFetch(`/users/${id}`, { method: "PATCH", body }),
  activateUser: (id) => apiFetch(`/users/${id}/activate`, { method: "POST" }),
  deactivateUser: (id) => apiFetch(`/users/${id}/deactivate`, { method: "POST" }),
  resetPassword: (id, newPassword) => apiFetch(`/users/${id}/reset-password`, { method: "POST", body: { newPassword } }),

  // Employees — read-only "hours saved" report only; full CRUD for the
  // Employees section lives in services/employeesApi.js, untouched.
  employeeHours: (query = "") => apiFetch(`/employees/hours-saved${query ? `?${query}` : ""}`),

  // Admin dashboard/office-boys/reimbursements — /api/v1/admin/*
  adminStats: () => apiFetch("/admin/stats"),
  adminTasks: (query = "") => apiFetch(`/admin/tasks${query ? `?${query}` : ""}`),
  adminTask: (id) => apiFetch(`/admin/tasks/${id}`),
  adminOfficeBoyStats: (query = "") => apiFetch(`/admin/office-boys/stats${query ? `?${query}` : ""}`),
  adminOfficeBoyStat: (id, query = "") => apiFetch(`/admin/office-boys/${id}/stats${query ? `?${query}` : ""}`),
  // NEW — GET /admin/receipts: the settlement/receipts feed behind the
  // Petty Cash tag's "receipts and settlement details" description. Not
  // the same as swaggerPettyCashApi.listEntries (ledger entries) — this
  // is the admin-wide receipts view across every office boy's tasks.
  adminReceipts: (query = "") => apiFetch(`/admin/receipts${query ? `?${query}` : ""}`),
  reimbursements: (query = "") => apiFetch(`/admin/reimbursements${query ? `?${query}` : ""}`),
  reimbursementRates: () => apiFetch("/admin/reimbursement-rates"),
  createRate: (body) => apiFetch("/admin/reimbursement-rates", { method: "POST", body }),
  deleteRate: (id) => apiFetch(`/admin/reimbursement-rates/${id}`, { method: "DELETE" }),

  // Generic Excel-export downloader — used for every "Export" button that
  // hits a real *_export_v1 endpoint (tasks, office-boy stats,
  // reimbursements, hours-saved).
  export: (path) => fetchBlob(path),
};

// ---------------------------------------------------------------------------
// Petty Cash — /api/v1/petty-cash/* (Petty Cash tag in Swagger)
// ---------------------------------------------------------------------------

export const swaggerPettyCashApi = {
  listEntries: (query = "") => apiFetch(`/petty-cash/entries${query ? `?${query}` : ""}`),
  createEntry: (body) => apiFetch("/petty-cash/entries", { method: "POST", body }),
  updateEntry: (id, body) => apiFetch(`/petty-cash/entries/${id}`, { method: "PATCH", body }),
  deleteEntry: (id) => apiFetch(`/petty-cash/entries/${id}`, { method: "DELETE" }),
  approveEntry: (id) => apiFetch(`/petty-cash/entries/${id}/approve`, { method: "POST" }),
  downloadReceipt: (id) => fetchBlob(`/petty-cash/entries/${id}/receipt`),
  extractReceipt: (file) => {
    const form = new FormData();
    form.append("file", file);
    return apiFetch("/petty-cash/entries/scan/extract", { method: "POST", body: form });
  },
  confirmScan: (uploadToken, body) =>
    apiFetch(`/petty-cash/entries/scan/confirm?uploadToken=${encodeURIComponent(uploadToken)}`, { method: "POST", body }),
  openMonth: (body) => apiFetch("/petty-cash/months", { method: "POST", body }),
  monthSummary: (year, month) => apiFetch(`/petty-cash/months/${year}/${month}/summary`),
  adjustment: (year, month, body) => apiFetch(`/petty-cash/months/${year}/${month}/adjustments`, { method: "POST", body }),
};
