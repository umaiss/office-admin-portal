/**
 * Employees API layer.
 *
 * Everything below is wired to the real OB Track backend
 * (http://13.205.21.213/api/v1) via apiClient.js EXCEPT the task-log
 * analytics block at the bottom (Monthly Trend / Task Distribution /
 * Employee Analytics Tracking table) — the real API has no endpoint for
 * per-task, per-month history, only a single /employees/{id}/stats summary.
 * That block stays mocked and is clearly labeled in the UI as preview data.
 *
 * A note on the real data model: POST /employees only accepts `name` and
 * an optional free-text `department` — there's no email/title/job-title
 * field, and at most 10 employees may be active at once (this is a
 * curated "Top 10" leaderboard, not a general HR directory). Status is
 * a plain `isActive` boolean, flipped via the /activate and /deactivate
 * routes rather than PATCH.
 *
 * Several response bodies (list, hours-saved, stats) aren't documented in
 * the OpenAPI schema, so the parsing below is defensive — it tries a few
 * common field-name/shape variants. If the real response uses different
 * keys, `normalizeEmployee` and the extract* helpers are the only places
 * that need adjusting.
 */

import { apiFetch } from "./apiClient.js";

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// Suggestions only (department is free text on the real API) — shown as a
// <datalist> in the create/edit form, not enforced.
const DEPARTMENTS = [
  "CEO",
  "COO",
  "CFO",
  "CTO",
  "Engineering",
  "IT / Tech Support",
  "DevOps",
  "QA",
  "Sales",
  "Marketing",
  "Finance",
  "HR",
  "Operations",
  "Customer Support",
];

function extractArray(data, keys = ["items", "data", "results", "employees", "rankings", "rows"]) {
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return [];
}

function normalizeEmployee(raw = {}) {
  const name = raw.name ?? raw.fullName ?? raw.full_name ?? "";
  return {
    id: raw.id ?? raw._id ?? raw.employeeId,
    name,
    department: raw.department ?? raw.dept ?? "",
    isActive: raw.isActive ?? raw.is_active ?? raw.active ?? true,
    status: (raw.isActive ?? raw.is_active ?? raw.active ?? true) ? "active" : "inactive",
    hoursSaved: raw.hoursSaved ?? raw.hours_saved ?? raw.totalHoursSaved ?? undefined,
    tasksCompleted: raw.tasksCompleted ?? raw.completedTasks ?? raw.taskCount ?? undefined,
    createdAt: raw.createdAt ?? raw.created_at,
    initials: initials(name || "?"),
    _raw: raw,
  };
}

// GET /api/v1/employees — List employees (admins get the full directory)
export async function listEmployees({ search = "", status = "", page = 1, pageSize = 20 } = {}) {
  const isActive = status === "active" ? true : status === "inactive" ? false : undefined;
  const data = await apiFetch("/employees", { query: { page, limit: pageSize, isActive, search } });
  const items = extractArray(data).map(normalizeEmployee);
  const meta = data?.meta ?? {};
  const total = meta.total ?? data?.total ?? items.length;
  return {
    items,
    total,
    page: meta.page ?? page,
    pageSize: meta.limit ?? pageSize,
    totalPages: meta.totalPages ?? Math.max(1, Math.ceil(total / pageSize)),
  };
}

// GET /api/v1/employees/{id} — Fetch one employee by id (admin only)
export async function getEmployee(id) {
  const data = await apiFetch(`/employees/${id}`);
  return normalizeEmployee(data);
}

// POST /api/v1/employees — Create an employee (admin only)
// Only `name` (required) and `department` (optional, free text) are
// accepted. Server returns 409 if 10 employees are already active.
export async function createEmployee({ name, department }) {
  const data = await apiFetch("/employees", {
    method: "POST",
    body: { name, ...(department ? { department } : {}) },
  });
  return normalizeEmployee(data);
}

// PATCH /api/v1/employees/{id} — Update an employee (admin only)
// Edits name/department only — active state has its own routes.
export async function updateEmployee(id, { name, department }) {
  const body = {};
  if (name !== undefined) body.name = name;
  if (department !== undefined) body.department = department;
  const data = await apiFetch(`/employees/${id}`, { method: "PATCH", body });
  return normalizeEmployee(data);
}

// DELETE /api/v1/employees/{id} — Delete an employee (admin only)
// Server returns 409 if the employee has linked tasks — deactivate instead.
export async function deleteEmployee(id) {
  await apiFetch(`/employees/${id}`, { method: "DELETE" });
  return { success: true };
}

// POST /api/v1/employees/{id}/activate — Activate an employee (admin only)
export async function activateEmployee(id) {
  const data = await apiFetch(`/employees/${id}/activate`, { method: "POST" });
  return data ? normalizeEmployee(data) : { id, isActive: true, status: "active" };
}

// POST /api/v1/employees/{id}/deactivate — Deactivate an employee (admin only)
export async function deactivateEmployee(id) {
  const data = await apiFetch(`/employees/${id}/deactivate`, { method: "POST" });
  return data ? normalizeEmployee(data) : { id, isActive: false, status: "inactive" };
}

// GET /api/v1/employees/{id}/stats — One employee's complete statistics (admin only)
// Response shape isn't documented (task counts per status, completed
// tasks, hours saved, distance, avg task duration, first/last activity) —
// returned as-is; EmployeeStatsModal renders it defensively.
export async function getEmployeeStats(id, { from, to } = {}) {
  return apiFetch(`/employees/${id}/stats`, { query: { from, to } });
}

// GET /api/v1/employees/hours-saved — Hours saved per employee (admin only)
// Optionally windowed by task completion date (from/to, ISO-8601 UTC).
export async function getHoursSaved({ from, to } = {}) {
  const data = await apiFetch("/employees/hours-saved", { query: { from, to } });
  const items = extractArray(data)
    .map(normalizeEmployee)
    .sort((a, b) => (b.hoursSaved ?? 0) - (a.hoursSaved ?? 0))
    .slice(0, 10)
    .map((e, i) => ({ ...e, rank: i + 1 }));
  const totals = data?.totals ?? data?.summary ?? null;
  return { items, totals };
}

// GET /api/v1/employees/hours-saved/export — Export hours saved as Excel (.xlsx) (admin only)
// Server generates the real workbook (with a totals row) — this just
// downloads it, same date window as getHoursSaved.
export async function exportHoursSavedFile({ from, to } = {}) {
  const res = await apiFetch("/employees/hours-saved/export", { query: { from, to }, raw: true });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "hours-saved.xlsx";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export { DEPARTMENTS };

// ---------------------------------------------------------------------------
// MOCK — Task-log analytics (Employee Analytics Tracking)
// ---------------------------------------------------------------------------
// The real API has no endpoint for per-task/per-month history (only the
// single-snapshot /stats above), so Monthly Trend, Task Distribution, and
// the Employee Analytics Tracking table stay mocked. `seedMockAnalytics`
// re-generates this mock data from whatever real employees are currently
// loaded, so the names in these preview sections line up with the real
// roster instead of showing unrelated placeholder people.

const YEARS = [2024, 2025, 2026];
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TASK_TYPES = [
  "Bug Fix",
  "Feature Development",
  "Client Support",
  "Report Generation",
  "Deployment",
  "Code Review",
  "Documentation",
  "Testing",
];

const FALLBACK_ROSTER = [
  { id: "PREVIEW-1", name: "Preview Employee A", department: "Front Desk" },
  { id: "PREVIEW-2", name: "Preview Employee B", department: "Logistics" },
  { id: "PREVIEW-3", name: "Preview Employee C", department: "Maintenance Dept" },
];

function generateTaskLogs(roster) {
  const logs = [];
  let logId = 1;
  roster.forEach((emp) => {
    const seed = String(emp.id).split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    YEARS.forEach((year, yi) => {
      MONTH_NAMES.forEach((month, mi) => {
        if (year === 2026 && mi > 7) return; // nothing past the current month
        const activity = (seed + yi * 13 + mi * 7) % 5;
        if (activity === 0) return;
        const taskCount = 1 + ((seed + mi) % 4);
        for (let t = 0; t < taskCount; t++) {
          const typeIdx = (seed + mi * 3 + t * 5) % TASK_TYPES.length;
          const hours = 1 + ((seed + mi + t * 2) % 8);
          logs.push({
            id: `LOG-${logId++}`,
            employeeId: emp.id,
            employeeName: emp.name,
            department: emp.department,
            year,
            month,
            monthIndex: mi,
            task: TASK_TYPES[typeIdx],
            hoursConsumed: hours,
          });
        }
      });
    });
  });
  return logs;
}

let _taskLogs = generateTaskLogs(FALLBACK_ROSTER);

// Call once real employees are loaded so the mock analytics reference
// real names instead of the fallback placeholder roster.
export function seedMockAnalytics(employees) {
  const roster = employees?.length ? employees : FALLBACK_ROSTER;
  _taskLogs = generateTaskLogs(roster);
}

const mockDelay = () => new Promise((resolve) => setTimeout(resolve, 200));

// MOCK — Raw, unaggregated task log rows ("Raw Tasks" table view).
export async function getTaskLogs({ employeeId = "", year = "", month = "", search = "" } = {}) {
  await mockDelay();
  return _taskLogs.filter((log) => {
    const matchesEmployee = !employeeId || log.employeeId === employeeId;
    const matchesYear = !year || String(log.year) === String(year);
    const matchesMonth = !month || log.month === month;
    const matchesSearch =
      !search ||
      log.employeeName.toLowerCase().includes(search.toLowerCase()) ||
      log.task.toLowerCase().includes(search.toLowerCase());
    return matchesEmployee && matchesYear && matchesMonth && matchesSearch;
  });
}

// MOCK — One row per employee/year/month ("Summary View" table).
export async function getTaskLogsSummary(filters = {}) {
  const rows = await getTaskLogs(filters);
  const map = new Map();
  rows.forEach((log) => {
    const key = `${log.employeeId}-${log.year}-${log.month}`;
    if (!map.has(key)) {
      map.set(key, {
        employeeId: log.employeeId,
        employeeName: log.employeeName,
        year: log.year,
        month: log.month,
        monthIndex: log.monthIndex,
        totalTasks: 0,
        totalHours: 0,
      });
    }
    const entry = map.get(key);
    entry.totalTasks += 1;
    entry.totalHours += log.hoursConsumed;
  });
  return Array.from(map.values()).sort(
    (a, b) => b.year - a.year || b.monthIndex - a.monthIndex || a.employeeName.localeCompare(b.employeeName)
  );
}

// MOCK — Tasks-per-month for a given year ("Monthly Trend" line chart).
export async function getMonthlyTrend({ year = YEARS[YEARS.length - 1], employeeId = "" } = {}) {
  const rows = await getTaskLogs({ year, employeeId });
  const counts = MONTH_NAMES.map((month) => ({ month, tasks: 0 }));
  rows.forEach((log) => {
    counts[log.monthIndex].tasks += 1;
  });
  return counts;
}

// MOCK — Share of tasks by employee/task type ("Task Distribution" donut).
export async function getTaskDistribution({ year = "", month = "", employeeId = "" } = {}) {
  const rows = await getTaskLogs({ year, month, employeeId });
  const map = new Map();
  rows.forEach((log) => {
    const key = employeeId ? log.task : log.employeeName;
    map.set(key, (map.get(key) || 0) + 1);
  });
  return Array.from(map.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);
}

// MOCK — Total hours logged across matching rows ("Total Time Logged" KPI).
export async function getTotalTimeLogged(filters = {}) {
  const rows = await getTaskLogs(filters);
  const totalHours = rows.reduce((sum, r) => sum + r.hoursConsumed, 0);
  return { totalHours, totalTasks: rows.length };
}

export function formatHoursMinutes(totalHours) {
  const totalMinutes = Math.round((totalHours || 0) * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours} Hours & ${minutes} Minutes`;
}

export { YEARS, MONTH_NAMES };
