import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../ui/Avatar.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";
import CollapsibleSection from "./CollapsibleSection.jsx";
import { api } from "../../lib/api.js";
import { downloadCsv } from "../../utils/exportCsv.js";
import { belongsToStaff, elapsedSince, extractRows, initials, km, money, todayKey } from "../../pages/office-boys/format.js";

const STATUS_LABEL = { ON_TASK: "On Task", AVAILABLE: "Available", OFFLINE: "Offline" };

function daysAgoKey(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

/**
 * The unified per-office-boy workspace — replaces the old dedicated
 * StaffDetail.jsx page + the separate Live Tracking / Task Activity /
 * Travel Analytics / Personal tabs. Everything about one person lives in
 * this single scrollable side panel: status header, compact overview,
 * live location, today's activity, travel, expenses, and a date-range
 * history browser.
 */
export default function StaffDetailDrawer({ row, open, onClose, onEdit, onToggleActive, onSaved }) {
  const staffId = row?.id;
  const [staff, setStaff] = useState(null);
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [reimbursements, setReimbursements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [resetPassword, setResetPasswordValue] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [resetSaving, setResetSaving] = useState(false);
  const [resetError, setResetError] = useState("");

  const [historyFrom, setHistoryFrom] = useState(daysAgoKey(7));
  const [historyTo, setHistoryTo] = useState(todayKey());
  const [historyTasks, setHistoryTasks] = useState([]);
  const [historyReimb, setHistoryReimb] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    if (!open || !staffId) return;
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([
      api.user(staffId).catch(() => null),
      api.adminOfficeBoyStat(staffId).catch(() => null),
      api.adminTasks("page=1&limit=100").catch(() => null),
      api.adminTasks("page=2&limit=100").catch(() => null),
      api.reimbursements("").catch(() => null),
    ]).then(([userRes, statsRes, taskRes1, taskRes2, reimbRes]) => {
      if (!active) return;
      const user = userRes?.data || userRes;
      const statsData = statsRes?.data || statsRes;
      const taskRows = [...extractRows(taskRes1), ...extractRows(taskRes2)];
      const reimbRows = extractRows(reimbRes);
      setStaff(user);
      setStats(statsData);
      setTasks(taskRows.filter((t) => belongsToStaff(t, staffId)));
      setReimbursements(reimbRows.filter((r) => belongsToStaff(r, staffId)));
      if (!user && !statsData) setError("Unable to load this staff member's live record.");
    }).catch((e) => active && setError(e.message || "Unable to load this staff member's live record."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [open, staffId]);

  useEffect(() => {
    if (!open || !staffId) return;
    let active = true;
    setHistoryLoading(true);
    Promise.all([
      api.adminTasks(`from=${historyFrom}&to=${historyTo}&page=1&limit=100`).catch(() => null),
      api.reimbursements("").catch(() => null),
    ]).then(([taskRes, reimbRes]) => {
      if (!active) return;
      setHistoryTasks(extractRows(taskRes).filter((t) => belongsToStaff(t, staffId)));
      const reimbRows = extractRows(reimbRes).filter((r) => belongsToStaff(r, staffId));
      const inRange = reimbRows.filter((r) => {
        const d = (r.createdAt || r.date || r.entryDate || "").slice(0, 10);
        return d && d >= historyFrom && d <= historyTo;
      });
      setHistoryReimb(inRange);
    }).finally(() => active && setHistoryLoading(false));
    return () => { active = false; };
  }, [open, staffId, historyFrom, historyTo]);

  const staffName = staff?.name || row?.name || "Office Boy";

  const travelRows = useMemo(
    () =>
      tasks
        .map((t) => ({
          id: t.id,
          time: t.endedAt || t.updatedAt || t.createdAt,
          startedAt: t.startedAt || t.createdAt,
          endedAt: t.endedAt,
          task: t.title || t.description || t.type || "Task",
          origin: t.origin || t.startLocation || t.pickupLocation || "Not provided by field app",
          destination: t.destination || t.location || t.vendorDetails?.destination || "Not provided by field app",
          distanceMeters: Number(t.distanceMeters || 0),
          status: String(t.status || "UNKNOWN").toUpperCase(),
          amount: Number(t.netAmount || 0),
        }))
        .sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0)),
    [tasks]
  );

  const todaysActivity = useMemo(() => {
    const today = todayKey();
    return travelRows.filter((r) => (r.time || "").slice(0, 10) === today || (r.startedAt || "").slice(0, 10) === today);
  }, [travelRows]);

  const expenseRows = useMemo(
    () =>
      reimbursements
        .map((r) => ({
          ref: r.id,
          date: r.createdAt || r.date || r.entryDate,
          category: r.category || r.type || "Reimbursement",
          description: r.description || r.note || r.reason || "—",
          status: String(r.status || "PENDING").toUpperCase(),
          amount: Number(r.amount ?? r.reimbursementAmount ?? r.totalAmount ?? 0),
        }))
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)),
    [reimbursements]
  );

  const today = todayKey();
  const todaysExpenseRows = expenseRows.filter((r) => (r.date || "").slice(0, 10) === today);
  const todaysExpenses = todaysExpenseRows.reduce((s, r) => s + r.amount, 0);
  const todaysDistanceMeters = todaysActivity.reduce((s, r) => s + r.distanceMeters, 0);

  const totalDistanceMeters = stats?.totalDistanceMeters ?? travelRows.reduce((sum, r) => sum + r.distanceMeters, 0);
  const pendingAmount =
    stats?.pendingReimbursementAmount ??
    expenseRows.filter((e) => !["REIMBURSED", "PAID", "APPROVED"].includes(e.status)).reduce((s, e) => s + e.amount, 0);
  const reimbursedAmount =
    stats?.reimbursedAmount ??
    expenseRows.filter((e) => ["REIMBURSED", "PAID", "APPROVED"].includes(e.status)).reduce((s, e) => s + e.amount, 0);
  const tasksCompleted = stats?.completedTasks ?? stats?.tasksCompleted ?? travelRows.filter((r) => r.status === "COMPLETED").length;

  const historyRows = useMemo(() => {
    const taskEvents = historyTasks.map((t) => ({
      id: `task-${t.id}`,
      date: t.endedAt || t.updatedAt || t.createdAt,
      kind: "Task",
      label: t.title || t.description || t.destination || "Task",
      amount: Number(t.netAmount || 0),
      distanceMeters: Number(t.distanceMeters || 0),
      status: String(t.status || "UNKNOWN").toUpperCase(),
    }));
    const reimbEvents = historyReimb.map((r) => ({
      id: `reimb-${r.id}`,
      date: r.createdAt || r.date || r.entryDate,
      kind: "Expense",
      label: r.description || r.category || "Reimbursement",
      amount: Number(r.amount ?? r.reimbursementAmount ?? r.totalAmount ?? 0),
      distanceMeters: 0,
      status: String(r.status || "PENDING").toUpperCase(),
    }));
    return [...taskEvents, ...reimbEvents].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }, [historyTasks, historyReimb]);

  function handleExportExpenses() {
    downloadCsv(
      `${staffName.replace(/\s+/g, "-").toLowerCase()}-expense-history.csv`,
      [
        { key: "ref", label: "Ref ID" },
        { key: "date", label: "Date" },
        { key: "category", label: "Category" },
        { key: "description", label: "Description" },
        { key: "status", label: "Status" },
        { key: "amount", label: "Amount (Rs)" },
      ],
      expenseRows
    );
  }

  if (!row) return null;
  const status = row.status;

  function generateRandomPassword() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    let out = "";
    for (let i = 0; i < 10; i++) out += chars[Math.floor(Math.random() * chars.length)];
    setResetPasswordValue(out);
    setResetConfirm(out);
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    if (resetPassword.length < 8) return setResetError("Password must contain at least 8 characters.");
    if (resetPassword !== resetConfirm) return setResetError("Password confirmation does not match.");
    setResetSaving(true);
    setResetError("");
    try {
      await api.resetPassword(staffId, resetPassword);
      setResetOpen(false);
      setResetPasswordValue("");
      setResetConfirm("");
      onSaved?.(`Password reset for ${staffName}.`);
    } catch (err) {
      setResetError(err.message || "Unable to reset this account's password.");
    } finally {
      setResetSaving(false);
    }
  }

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-on-surface/20 backdrop-blur-sm z-[65] transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />
      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[560px] max-w-full bg-background shadow-2xl z-[65] transform transition-transform duration-300 ease-in-out border-l border-outline-variant flex flex-col ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-outline-variant bg-surface-container-lowest shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-4 min-w-0">
              <Avatar initials={initials(staffName)} alt={staffName} size="w-14 h-14" />
              <div className="min-w-0">
                <h2 className="font-headline-lg text-headline-lg text-on-surface truncate">{loading ? "Loading…" : staffName}</h2>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <StatusBadge label={STATUS_LABEL[status]} />
                  {row.task && (
                    <span className="text-xs text-secondary truncate max-w-[220px]">
                      Current task: {row.currentTaskLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full text-secondary hover:bg-surface-container-high hover:text-on-surface active:scale-95 transition-all duration-150 shrink-0">
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <Link
              to={`/office-boys/staff/${staffId}`}
              className="text-xs text-secondary hover:text-primary flex items-center gap-1 min-w-0"
              title={`Copy a shareable link — full ID ${staffId}`}
            >
              <span className="material-symbols-outlined text-sm shrink-0">link</span>
              <span className="truncate font-mono">ID: {String(staffId || "").slice(0, 8)}…</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <button
              onClick={() => onEdit(row)}
              className="h-9 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150 whitespace-nowrap flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">edit</span>
              Edit
            </button>
            <button
              onClick={() => onToggleActive(row)}
              className={`h-9 px-3 rounded-lg border text-sm font-medium transition-all duration-150 whitespace-nowrap flex items-center gap-1.5 ${
                row.isActive
                  ? "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low hover:border-outline"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              }`}
            >
              <span className="material-symbols-outlined text-sm">{row.isActive ? "toggle_off" : "toggle_on"}</span>
              {row.isActive ? "Deactivate" : "Activate"}
            </button>
            <button
              onClick={() => { setResetError(""); setResetPasswordValue(""); setResetConfirm(""); setResetOpen(true); }}
              className="h-9 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150 whitespace-nowrap flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">lock_reset</span>
              Reset Password
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && <div className="rounded-lg bg-error-container text-on-error-container px-4 py-3 text-sm">{error}</div>}

          {/* Compact overview */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              ["Today's Distance", km(todaysDistanceMeters)],
              ["Today's Tasks", todaysActivity.length],
              ["Today's Expenses", money(todaysExpenses)],
              ["Amount Owed", money(pendingAmount)],
              ["Reimbursed", money(reimbursedAmount)],
              ["Tasks Completed", tasksCompleted],
            ].map(([label, value]) => (
              <div key={label} className="bg-surface-container-lowest border border-outline-variant rounded-lg p-3">
                <p className="text-[11px] text-secondary">{label}</p>
                <p className="font-semibold text-on-surface mt-0.5">{loading ? "…" : value}</p>
              </div>
            ))}
          </div>

          {/* Today's Activity */}
          <CollapsibleSection
            icon="checklist"
            title="Today's Activity"
            subtitle={`${todaysActivity.length} task${todaysActivity.length === 1 ? "" : "s"} today`}
            defaultOpen
          >
            {loading ? (
              <p className="text-sm text-secondary py-4 text-center">Loading…</p>
            ) : todaysActivity.length === 0 ? (
              <p className="text-sm text-secondary py-4 text-center">No tasks recorded for today yet.</p>
            ) : (
              <div className="overflow-x-auto -mx-1">
                <table className="w-full text-left text-sm min-w-[480px]">
                  <thead>
                    <tr className="text-xs text-secondary">
                      <th className="px-1 py-2 font-medium">Task</th>
                      <th className="px-1 py-2 font-medium">Start</th>
                      <th className="px-1 py-2 font-medium">End</th>
                      <th className="px-1 py-2 font-medium text-right">Distance</th>
                      <th className="px-1 py-2 font-medium">Status</th>
                      <th className="px-1 py-2 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {todaysActivity.map((t) => (
                      <tr key={t.id}>
                        <td className="px-1 py-2 max-w-[120px] truncate" title={t.task}>{t.task}</td>
                        <td className="px-1 py-2 whitespace-nowrap text-secondary">{t.startedAt ? new Date(t.startedAt).toLocaleTimeString() : "—"}</td>
                        <td className="px-1 py-2 whitespace-nowrap text-secondary">{t.endedAt ? new Date(t.endedAt).toLocaleTimeString() : elapsedSince(t.startedAt)}</td>
                        <td className="px-1 py-2 text-right">{km(t.distanceMeters)}</td>
                        <td className="px-1 py-2"><StatusBadge label={t.status} /></td>
                        <td className="px-1 py-2 text-right">{money(t.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CollapsibleSection>

          {/* Travel */}
          <CollapsibleSection icon="route" title="Travel" subtitle={`${km(totalDistanceMeters)} total`}>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-surface-container-low rounded-lg p-3">
                <p className="text-[11px] text-secondary">Total Distance</p>
                <p className="font-semibold mt-0.5">{km(totalDistanceMeters)}</p>
              </div>
              <div className="bg-surface-container-low rounded-lg p-3">
                <p className="text-[11px] text-secondary">Task Travel</p>
                <p className="font-semibold mt-0.5">{km(travelRows.reduce((s, r) => s + r.distanceMeters, 0))}</p>
              </div>
              <div className="bg-surface-container-low rounded-lg p-3">
                <p className="text-[11px] text-secondary">Commute</p>
                <p className="font-semibold mt-0.5 text-secondary">Not tracked</p>
              </div>
            </div>
            {travelRows.length === 0 ? (
              <p className="text-sm text-secondary py-4 text-center">No travel history for this staff member yet.</p>
            ) : (
              <div className="overflow-x-auto -mx-1">
                <table className="w-full text-left text-sm min-w-[520px]">
                  <thead>
                    <tr className="text-xs text-secondary">
                      <th className="px-1 py-2 font-medium">Date &amp; Time</th>
                      <th className="px-1 py-2 font-medium">Origin</th>
                      <th className="px-1 py-2 font-medium">Destination</th>
                      <th className="px-1 py-2 font-medium text-right">Distance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {travelRows.slice(0, 8).map((row2) => (
                      <tr key={row2.id}>
                        <td className="px-1 py-2 whitespace-nowrap">{row2.time ? new Date(row2.time).toLocaleString() : "—"}</td>
                        <td className="px-1 py-2 max-w-[110px] truncate" title={row2.origin}>{row2.origin}</td>
                        <td className="px-1 py-2 max-w-[110px] truncate" title={row2.destination}>{row2.destination}</td>
                        <td className="px-1 py-2 text-right">{km(row2.distanceMeters)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CollapsibleSection>

          {/* Expenses */}
          <CollapsibleSection icon="payments" title="Expenses" subtitle={`${money(pendingAmount)} pending`}
            badge={
              <button
                onClick={(e) => { e.stopPropagation(); handleExportExpenses(); }}
                className="text-xs text-primary font-semibold hover:underline underline-offset-2 transition-colors duration-150"
              >
                Export
              </button>
            }
          >
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-surface-container-low rounded-lg p-3">
                <p className="text-[11px] text-secondary">Today's Expenses</p>
                <p className="font-semibold mt-0.5">{money(todaysExpenses)}</p>
              </div>
              <div className="bg-surface-container-low rounded-lg p-3">
                <p className="text-[11px] text-secondary">Reimbursed to Date</p>
                <p className="font-semibold mt-0.5">{money(reimbursedAmount)}</p>
              </div>
            </div>
            {expenseRows.length === 0 ? (
              <p className="text-sm text-secondary py-4 text-center">No reimbursement records for this staff member yet.</p>
            ) : (
              <div className="overflow-x-auto -mx-1">
                <table className="w-full text-left text-sm min-w-[520px]">
                  <thead>
                    <tr className="text-xs text-secondary">
                      <th className="px-1 py-2 font-medium">Date</th>
                      <th className="px-1 py-2 font-medium">Category</th>
                      <th className="px-1 py-2 font-medium">Description</th>
                      <th className="px-1 py-2 font-medium">Status</th>
                      <th className="px-1 py-2 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {expenseRows.slice(0, 8).map((e) => (
                      <tr key={e.ref}>
                        <td className="px-1 py-2 whitespace-nowrap text-secondary">{e.date ? new Date(e.date).toLocaleDateString() : "—"}</td>
                        <td className="px-1 py-2">{e.category}</td>
                        <td className="px-1 py-2 max-w-[130px] truncate" title={e.description}>{e.description}</td>
                        <td className="px-1 py-2"><StatusBadge label={e.status} /></td>
                        <td className="px-1 py-2 text-right">{money(e.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CollapsibleSection>

          {/* History */}
          <CollapsibleSection icon="history" title="History" subtitle="Browse a previous date range">
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <label className="flex items-center gap-2 text-sm text-secondary">
                From
                <input
                  type="date"
                  value={historyFrom}
                  max={historyTo}
                  onChange={(e) => setHistoryFrom(e.target.value)}
                  className="h-9 px-2 rounded-lg border border-outline-variant bg-background"
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-secondary">
                To
                <input
                  type="date"
                  value={historyTo}
                  min={historyFrom}
                  max={todayKey()}
                  onChange={(e) => setHistoryTo(e.target.value)}
                  className="h-9 px-2 rounded-lg border border-outline-variant bg-background"
                />
              </label>
            </div>
            {historyLoading ? (
              <p className="text-sm text-secondary py-4 text-center">Loading history…</p>
            ) : historyRows.length === 0 ? (
              <p className="text-sm text-secondary py-4 text-center">No activity in this date range.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {historyRows.map((h) => (
                  <div key={h.id} className="flex items-center gap-3 rounded-lg border border-outline-variant px-3 py-2">
                    <span className={`material-symbols-outlined text-[18px] ${h.kind === "Task" ? "text-primary" : "text-tertiary"}`}>
                      {h.kind === "Task" ? "task_alt" : "receipt_long"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-on-surface truncate">{h.label}</p>
                      <p className="text-xs text-secondary">{h.date ? new Date(h.date).toLocaleString() : "—"}</p>
                    </div>
                    {h.distanceMeters > 0 && <span className="text-xs text-secondary shrink-0">{km(h.distanceMeters)}</span>}
                    <span className="text-sm font-medium shrink-0">{money(h.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </CollapsibleSection>
        </div>
      </div>

      {resetOpen && (
        <div className="fixed inset-0 z-[80] bg-black/40 flex items-center justify-center p-4" onClick={() => setResetOpen(false)}>
          <form onSubmit={handleResetPassword} onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-surface-container-lowest rounded-xl shadow-xl p-6 space-y-4">
            <div>
              <h2 className="font-headline-md text-headline-md text-on-surface">Reset password</h2>
              <p className="text-sm text-secondary mt-1">Set a new password for {staffName}'s account. Share it with them securely — this does not notify them automatically.</p>
            </div>
            {resetError && <div className="rounded-lg bg-error-container text-on-error-container px-4 py-3 text-sm">{resetError}</div>}
            <div>
              <label className="text-sm font-medium text-on-surface">New password</label>
              <div className="flex gap-2 mt-1">
                <input
                  autoFocus
                  required
                  minLength={8}
                  type="text"
                  value={resetPassword}
                  onChange={(e) => setResetPasswordValue(e.target.value)}
                  className="flex-1 h-11 px-3 border border-outline-variant rounded-lg font-mono text-sm"
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  onClick={generateRandomPassword}
                  className="h-11 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150 whitespace-nowrap"
                >
                  Generate
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-on-surface">Confirm password</label>
              <input
                required
                minLength={8}
                type="text"
                value={resetConfirm}
                onChange={(e) => setResetConfirm(e.target.value)}
                className="w-full h-11 px-3 mt-1 border border-outline-variant rounded-lg font-mono text-sm"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setResetOpen(false)}
                className="flex-1 h-10 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150"
              >
                Cancel
              </button>
              <button
                disabled={resetSaving}
                className="flex-1 h-10 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:shadow-none"
              >
                {resetSaving ? "Resetting…" : "Reset password"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
