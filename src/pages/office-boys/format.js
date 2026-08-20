/**
 * Shared formatting + normalization helpers for the unified Office Boys
 * workspace. Centralized here so the summary strip, table, live map, and
 * detail drawer all format the same underlying backend fields identically.
 */

export const money = (value) =>
  `Rs. ${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

export const km = (meters) => `${(Number(meters || 0) / 1000).toFixed(1)} km`;

export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

export function timeAgo(ms) {
  if (ms == null) return "";
  const seconds = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return `${hours}h ago`;
}

export function elapsedSince(iso) {
  if (!iso) return "—";
  const started = new Date(iso).getTime();
  if (Number.isNaN(started)) return "—";
  const minutes = Math.max(0, Math.round((Date.now() - started) / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}

export function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function dayKey(value) {
  return String(value || "").slice(0, 10);
}

/** Every list endpoint in this backend wraps rows a little differently. */
export function extractRows(res) {
  const payload = res?.data ?? res;
  if (Array.isArray(payload)) return payload;
  return payload?.items || payload?.rows || payload?.data || [];
}

/** The API has no per-office-boy filter param on tasks/reimbursements, so
 * every page in this app filters client-side against these possible id
 * fields — kept identical to the original pages so behavior doesn't drift. */
export function belongsToStaff(row, staffId) {
  return (
    String(row.officeBoyId ?? row.employee?.id ?? row.officeBoy?.id ?? row.userId ?? "") ===
    String(staffId)
  );
}

export function staffLabel(row) {
  return row.employee?.name || row.officeBoy?.name || row.employeeName || row.name || null;
}
