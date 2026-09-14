import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TopBar from "../../components/layout/TopBar.jsx";
import SummaryStrip from "../../components/office-boys/SummaryStrip.jsx";
import OfficeBoysTable from "../../components/office-boys/OfficeBoysTable.jsx";
import StaffDetailDrawer from "../../components/office-boys/StaffDetailDrawer.jsx";
import AllTasksView from "../../components/office-boys/AllTasksView.jsx";
import AddOfficeBoyModal from "../../components/office-boys/AddOfficeBoyModal.jsx";
import ReimbursementsView from "../../components/office-boys/ReimbursementsView.jsx";
import { useOfficeBoysData } from "./useOfficeBoysData.js";
import { useToast } from "../../context/ToastContext.jsx";
import { api, downloadBlob } from "../../lib/api.js";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "ON_TASK", label: "On Task" },
  { value: "AVAILABLE", label: "Available" },
  { value: "OFFLINE", label: "Offline" },
];

/**
 * Unified Office Boys workspace — replaces the old Live Tracking /
 * Task Activity / Travel Analytics / Personal / Management tab strip.
 * Everything lives here: summary, search + filters, and a roster table
 * whose Status column IS the live-tracking signal (On Task / Available /
 * Offline, refreshed every 20s) — no separate map view needed. Clicking a
 * row opens a detail drawer with status/location/activity/travel/expenses/
 * history in one place. All Tasks is reached as a focused overlay from a
 * button instead of a separate route.
 */
export default function OfficeBoysWorkspace() {
  const { staffId: routeStaffId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { rows, summary, loading, error, lastUpdated, refresh } = useOfficeBoysData();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [allTasksOpen, setAllTasksOpen] = useState(false);
  const [reimbOpen, setReimbOpen] = useState(false);
  const [exportingStats, setExportingStats] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  // Deep link support: /office-boys/staff/:id opens the drawer directly.
  useEffect(() => {
    if (!routeStaffId || !rows.length) return;
    const match = rows.find((r) => String(r.id) === String(routeStaffId));
    if (match) {
      setSelected(match);
      setDrawerOpen(true);
    }
  }, [routeStaffId, rows]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (status && r.status !== status) return false;
      if (!term) return true;
      return (
        r.name?.toLowerCase().includes(term) ||
        r.phone?.toLowerCase().includes(term) ||
        r.currentTaskLabel?.toLowerCase().includes(term)
      );
    });
  }, [rows, search, status]);

  function openStaff(row) {
    setSelected(row);
    setDrawerOpen(true);
    navigate(`/office-boys/staff/${row.id}`, { replace: false });
  }

  function closeDrawer() {
    setDrawerOpen(false);
    if (routeStaffId) navigate("/office-boys", { replace: true });
  }

  function openStaffById(id) {
    const match = rows.find((r) => String(r.id) === String(id));
    if (match) {
      setAllTasksOpen(false);
      openStaff(match);
    }
  }

  function openEdit(row) {
    setEditing(row);
    setAddOpen(true);
  }

  async function toggleActive(row) {
    try {
      if (row.isActive) await api.deactivateUser(row.id);
      else await api.activateUser(row.id);
      showToast(`${row.name} is now ${row.isActive ? "inactive" : "active"}.`);
      await refresh();
    } catch (e) {
      showToast(e.message || "Unable to change account status.");
    }
  }

  async function handleExportStats() {
    setExportingStats(true);
    try {
      const result = await api.export("/admin/office-boys/stats/export");
      downloadBlob(result, "office-boy-stats.xlsx");
    } catch (e) {
      showToast(e.message || "Unable to export office boy statistics.");
    } finally {
      setExportingStats(false);
    }
  }

  return (
    <>
      <TopBar
        breadcrumb={["Admin", "Office Boys"]}
        actions={
          <>
            <button
              onClick={() => setAllTasksOpen(true)}
              className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150"
            >
              <span className="material-symbols-outlined text-sm">list_alt</span>
              All Tasks
            </button>
            <button
              onClick={() => setReimbOpen(true)}
              className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150"
            >
              <span className="material-symbols-outlined text-sm">payments</span>
              Reimbursements
            </button>
            <button
              onClick={() => { setEditing(null); setAddOpen(true); }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150"
            >
              <span className="material-symbols-outlined text-sm">person_add</span>
              Add Office Boy
            </button>
          </>
        }
      />

      <main className="flex-1 overflow-y-auto p-margin-page bg-background">
        <div className="max-w-container-max mx-auto space-y-stack-lg">
          <div>
            <h1 className="font-display-lg text-display-lg text-on-surface">Office Boys</h1>
            <p className="text-secondary mt-1">
              Everything about your office boys — status, tasks, travel, and expenses — in one place.
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-error-container text-on-error-container px-4 py-3 flex items-center justify-between">
              <span>{error}</span>
              <button onClick={() => refresh()} className="font-semibold underline">Retry</button>
            </div>
          )}

          <SummaryStrip summary={summary} loading={loading} />

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-sm">search</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or phone…"
                className="pl-9 pr-4 h-10 w-full bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary transition-colors duration-150"
              />
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-10 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest text-sm"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <span className="flex items-center gap-1.5 text-sm text-secondary sm:ml-auto">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              {lastUpdated ? "Live" : "Loading…"}
            </span>
            <button
              onClick={handleExportStats}
              disabled={exportingStats || loading}
              className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150 disabled:opacity-50"
            >
              {exportingStats ? "Exporting…" : "Export Stats"}
            </button>
            <button
              onClick={() => refresh()}
              disabled={loading}
              className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150 disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          <OfficeBoysTable
            rows={filtered}
            loading={loading}
            onSelect={openStaff}
            onEdit={openEdit}
            onToggleActive={toggleActive}
          />
        </div>
      </main>

      <StaffDetailDrawer
        row={selected}
        open={drawerOpen}
        onClose={closeDrawer}
        onEdit={openEdit}
        onToggleActive={toggleActive}
        onSaved={(msg) => { showToast(msg); refresh(); }}
      />

      {allTasksOpen && (
        <AllTasksView
          officeBoys={rows}
          onClose={() => setAllTasksOpen(false)}
          onSelectStaff={openStaffById}
        />
      )}

      {reimbOpen && (
        <ReimbursementsView
          officeBoys={rows}
          onClose={() => setReimbOpen(false)}
        />
      )}

      <AddOfficeBoyModal
        open={addOpen}
        editing={editing}
        onClose={() => setAddOpen(false)}
        onSaved={(msg) => { showToast(msg); refresh(); }}
      />
    </>
  );
}
