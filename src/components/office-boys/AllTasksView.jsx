import React, { useEffect, useState } from "react";
import StatusBadge from "../ui/StatusBadge.jsx";
import { api, downloadBlob } from "../../lib/api.js";
import { extractRows, km } from "../../pages/office-boys/format.js";

const queryString = (filters) =>
  Object.entries(filters)
    .filter(([, value]) => value !== "" && value !== undefined)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

/**
 * Global "All Tasks" view — every task across every office boy, with
 * filters. Reached from a button inside the Office Boys workspace instead
 * of a separate top-level tab, per the "Office Boys → Activity" + optional
 * global view structure.
 */
export default function AllTasksView({ officeBoys, onClose, onSelectStaff }) {
  const [tasks, setTasks] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ status: "", from: "", to: "", search: "", officeBoyId: "" });
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const limit = 10;

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await api.adminTasks(queryString({ ...filters, page, limit }));
      const payload = extractRows(response);
      let rows = Array.isArray(payload) ? payload : [];
      if (filters.officeBoyId) {
        rows = rows.filter(
          (t) => String(t.officeBoyId ?? t.employee?.id ?? t.officeBoy?.id ?? "") === filters.officeBoyId
        );
      }
      setTasks(rows);
      setTotal(response?.total ?? response?.meta?.total ?? rows.length);
    } catch (e) {
      setError(e.message || "Unable to load tasks.");
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters.status, filters.from, filters.to, filters.search, filters.officeBoyId]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  async function openDetail(task) {
    setDetail({ ...task, loading: true });
    try {
      const full = await api.adminTask(task.id);
      setDetail(full?.data || full);
    } catch (e) {
      setDetail({ ...task, detailError: e.message });
    }
  }

  async function handleExport() {
    try {
      const qs = queryString(filters);
      const result = await api.export(`/admin/tasks/export${qs ? `?${qs}` : ""}`);
      downloadBlob(result, "all-tasks.xlsx");
    } catch (e) {
      setError(e.message || "Unable to export tasks.");
    }
  }

  const setFilter = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const statusStyle = {
    COMPLETED: "bg-emerald-50 text-emerald-700",
    IN_PROGRESS: "bg-surface-container-high text-on-surface-variant",
    PENDING: "bg-surface-container-high text-secondary",
    CANCELLED: "bg-error-container text-on-error-container",
  };

  return (
    <div className="fixed inset-0 z-[60] bg-background flex flex-col">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-outline-variant bg-surface-container-lowest shrink-0">
        <div>
          <p className="font-label-md text-label-md text-primary">All office boys</p>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">All Tasks</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            disabled={loading || !tasks.length}
            className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150 disabled:opacity-50"
          >
            Export
          </button>
          <button
            onClick={onClose}
            className="h-10 w-10 flex items-center justify-center rounded-lg border border-outline-variant bg-surface-container-lowest text-secondary hover:bg-surface-container-low hover:text-on-surface hover:border-outline transition-all duration-150"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 max-w-container-max mx-auto w-full">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm flex flex-wrap gap-4">
          <label className="flex flex-col gap-1 text-sm text-secondary">
            Office boy
            <select
              value={filters.officeBoyId}
              onChange={(e) => setFilter("officeBoyId", e.target.value)}
              className="h-10 px-3 rounded-lg border border-outline-variant bg-background min-w-40"
            >
              <option value="">All office boys</option>
              {officeBoys.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-secondary">
            From
            <input type="date" value={filters.from} onChange={(e) => setFilter("from", e.target.value)} className="h-10 px-3 rounded-lg border border-outline-variant bg-background" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-secondary">
            To
            <input type="date" value={filters.to} onChange={(e) => setFilter("to", e.target.value)} className="h-10 px-3 rounded-lg border border-outline-variant bg-background" />
          </label>
          <label className="flex flex-col gap-1 text-sm text-secondary">
            Status
            <select value={filters.status} onChange={(e) => setFilter("status", e.target.value)} className="h-10 px-3 rounded-lg border border-outline-variant bg-background">
              <option value="">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-secondary flex-1 min-w-56">
            Search (task, destination)
            <input value={filters.search} onChange={(e) => setFilter("search", e.target.value)} placeholder="Task, destination, or employee" className="h-10 px-3 rounded-lg border border-outline-variant bg-background" />
          </label>
        </div>

        {error && <div className="rounded-lg bg-error-container text-on-error-container p-3">{error}</div>}

        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface font-label-md text-label-md text-secondary border-b border-outline-variant sticky top-0">
                <tr>
                  {["Task ID", "Staff Member", "Task", "Destination", "Distance", "Updated", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-6 py-4 font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {loading ? (
                  <tr><td colSpan={8} className="p-10 text-center text-secondary">Loading tasks…</td></tr>
                ) : tasks.length ? (
                  tasks.map((task) => {
                    const employee =
                      task.employee?.name ||
                      task.officeBoy?.name ||
                      task.employeeName ||
                      officeBoys.find((u) => u.id === task.officeBoyId)?.name ||
                      "Not linked";
                    const status = String(task.status || "UNKNOWN").toUpperCase();
                    return (
                      <tr key={task.id} className="hover:bg-surface-container-low">
                        <td className="px-6 py-4 font-mono text-xs text-secondary">{task.id}</td>
                        <td className="px-6 py-4 font-medium">
                          <button
                            onClick={() => onSelectStaff(task.officeBoyId ?? task.employee?.id ?? task.officeBoy?.id)}
                            className="hover:text-primary hover:underline"
                          >
                            {employee}
                          </button>
                        </td>
                        <td className="px-6 py-4">{task.title || task.description || task.type || "—"}</td>
                        <td className="px-6 py-4 text-secondary">{task.destination || task.location || task.vendorDetails?.destination || "—"}</td>
                        <td className="px-6 py-4 text-secondary">{km(task.distanceMeters)}</td>
                        <td className="px-6 py-4 text-secondary">{task.updatedAt || task.createdAt ? new Date(task.updatedAt || task.createdAt).toLocaleString() : "—"}</td>
                        <td className="px-6 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[status] || "bg-surface-container-high text-secondary"}`}>{status}</span>
                        </td>
                        <td className="px-6 py-4">
                          <button onClick={() => openDetail(task)} className="text-primary text-sm font-semibold">View</button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr><td colSpan={8} className="p-10 text-center text-secondary">No tasks match these filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t border-outline-variant bg-surface flex items-center justify-between">
            <span className="text-secondary text-sm">{total} task records</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="h-8 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-low hover:border-outline transition-all duration-150 disabled:opacity-40">Previous</button>
              <span className="h-8 px-3 flex items-center text-sm text-secondary">Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="h-8 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-low hover:border-outline transition-all duration-150 disabled:opacity-40">Next</button>
            </div>
          </div>
        </div>
      </div>

      {detail && (
        <div className="fixed inset-0 z-[70] bg-black/30 flex items-center justify-center p-4" onClick={() => setDetail(null)}>
          <div className="w-full max-w-xl rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-primary">Task detail</p>
                <h2 className="text-2xl font-bold mt-1">{detail.title || detail.description || "Task"}</h2>
              </div>
              <button onClick={() => setDetail(null)}><span className="material-symbols-outlined">close</span></button>
            </div>
            {detail.loading ? (
              <p className="mt-6 text-secondary">Loading detail…</p>
            ) : detail.detailError ? (
              <p className="mt-6 text-error">{detail.detailError}</p>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                {Object.entries(detail)
                  .filter(([key, value]) => ["id", "status", "destination", "createdAt", "updatedAt", "description", "employee"].includes(key) && value !== undefined && value !== null)
                  .map(([key, value]) => (
                    <div key={key} className="rounded-lg bg-surface-container-low p-3">
                      <p className="text-xs text-secondary">{key}</p>
                      <p className="mt-1 break-words">{typeof value === "object" ? value.name || JSON.stringify(value) : String(value)}</p>
                    </div>
                  ))}
              </div>
            )}
            <div className="mt-6 flex justify-end">
              <button onClick={() => setDetail(null)} className="px-4 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
