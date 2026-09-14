import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import TopBar from "../components/layout/TopBar.jsx";
import NewLedgerEntryDrawer from "../components/petty-cash/NewLedgerEntryDrawer.jsx";
import Modal from "../components/common/Modal.jsx";
import Avatar from "../components/ui/Avatar.jsx";
import { downloadBlob, swaggerPettyCashApi } from "../lib/api.js";
import { useToast } from "../context/ToastContext.jsx";
import { CATEGORY_BADGE_STYLE as categoryStyleFor, CATEGORY_ICON as iconFor } from "../utils/categoryColors.js";

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const CATEGORIES = ["TRANSPORT", "FUEL", "OFFICE_SUPPLIES", "COURIER", "MAINTENANCE_REPAIRS", "UTILITIES", "MEALS_REFRESHMENTS", "PRINTING_STATIONERY", "GUEST_HOSPITALITY", "MISCELLANEOUS", "OTHER"];
const titleCase = (value) => (value || "").toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
const money = (value) => `PKR ${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// Same as money() but with an explicit +/− sign, for values that can go
// either way (net adjustments, the adjustment-preview delta).
const moneySigned = (value) => {
  const n = Number(value || 0);
  if (n > 0.004) return `+${money(n)}`;
  if (n < -0.004) return `−${money(Math.abs(n))}`;
  return money(0);
};
const dateParts = (value) => {
  if (!value) return { dayMonth: "—", year: "" };
  const d = new Date(`${value}T00:00:00`);
  return {
    dayMonth: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
    year: d.toLocaleDateString("en-GB", { year: "numeric" }),
  };
};
const errorText = (error) => error?.message || "The backend request failed. Please try again.";
const initialsOf = (name) => (name || "").trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
const monthLabel = (y, m) => `${MONTH_NAMES[m - 1]} ${y}`;
const prevMonthLabel = (y, m) => (m === 1 ? monthLabel(y - 1, 12) : monthLabel(y, m - 1));
const nextMonthOf = (y, m) => (m === 12 ? { year: y + 1, month: 1 } : { year: y, month: m + 1 });

/**
 * The backend's monthly summary only ever gives us three authoritative
 * numbers: openingBalance, totalExpenses and remainingBalance (plus
 * openingBalanceSource/isClosed). There is no separate "monthly allocation"
 * field and no "total adjustments" total — so both are derived here rather
 * than tracked separately, which guarantees the dashboard can never drift
 * out of sync with what the backend actually computed.
 *
 *   netAdjustments = remainingBalance − openingBalance + totalExpenses
 *   availableCash  = openingBalance + netAdjustments   (== remainingBalance + totalExpenses)
 *   closingBalance = availableCash − totalExpenses     (== remainingBalance)
 */
function deriveFinancials(summary) {
  if (!summary) return null;
  const openingBalance = Number(summary.openingBalance || 0);
  const totalExpenses = Number(summary.totalExpenses || 0);
  const remainingBalance = Number(summary.remainingBalance || 0);
  const netAdjustments = remainingBalance - openingBalance + totalExpenses;
  const availableCash = openingBalance + netAdjustments;
  return { openingBalance, totalExpenses, remainingBalance, netAdjustments, availableCash };
}

function normalizeLedger(response) {
  return Array.isArray(response) ? { data: response, meta: { total: response.length } } : { data: response?.data || [], meta: response?.meta || {} };
}

// Cash Position panel — a single unified card built around a linear budget
// bar (the fintech "how much of my budget is left" pattern — think a
// YNAB/Monzo category bar), not another radial gauge + row of icon-chip
// boxes. The Dashboard, Office Boys and Employees pages already use that
// gauge-plus-tiles language everywhere; repeating it here is exactly what
// reads as "generic dashboard boxes" on the one page where the whole point
// is a monthly cash *budget*. This is one continuous surface: a headline
// closing-balance figure with an at-a-glance status ("Healthy" / "Monitor
// spend" / "Low cash"), the budget bar itself, and the supporting figures
// as a plain label/value strip — no nested cards, no icon circles, no dead
// space, and it reads top-to-bottom the way an admin actually thinks about
// it ("what do I have left, and do I need to act").
function CashPositionPanel({ summary, financials, year, month, reviewCount, activePanel, onToggleAdjustment, onToggleOpenMonth, adjustmentDisabled, panelContent }) {
  const hasData = Boolean(summary && financials);
  const pctUsedRaw = hasData && financials.availableCash > 0 ? Math.min(100, (financials.totalExpenses / financials.availableCash) * 100) : 0;
  const pctUsed = Math.round(pctUsedRaw);
  // Only surface a status chip when there's actually something to flag — a
  // "Healthy" badge next to every normal balance is noise, not information.
  const status = !hasData
    ? { label: "No ledger open", chip: "bg-surface-container-high text-secondary" }
    : pctUsed >= 85
    ? { label: "Low cash — top up soon", chip: "bg-error-container text-on-error-container" }
    : pctUsed >= 60
    ? { label: "Monitor spend", chip: "bg-warning-container text-on-warning-container" }
    : null;
  const barColor = pctUsed >= 85 ? "bg-error" : pctUsed >= 60 ? "bg-warning" : "bg-primary";

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl shadow-sm p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-label-md text-label-md text-secondary">{monthLabel(year, month)} closing balance</p>
          <div className="flex items-baseline flex-wrap gap-3 mt-1">
            <span className="font-display-lg text-display-lg text-on-surface">{hasData ? money(financials.remainingBalance) : "—"}</span>
            {status && <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${status.chip}`}>{status.label}</span>}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleAdjustment}
            disabled={adjustmentDisabled}
            title={adjustmentDisabled ? "Open this month's ledger first" : activePanel === "adjustment" ? "Close" : "Record a top-up or correction"}
            className={`h-10 px-4 rounded-lg border border-transparent font-label-md text-label-md font-semibold inline-flex items-center gap-1.5 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed ${
              activePanel === "adjustment" ? "bg-primary text-white shadow-sm" : "bg-primary-fixed text-primary hover:bg-primary hover:text-white hover:shadow-sm"
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">{activePanel === "adjustment" ? "close" : "tune"}</span>
            {activePanel === "adjustment" ? "Close" : "Record adjustment"}
          </button>
          <button
            type="button"
            onClick={onToggleOpenMonth}
            className="h-10 px-4 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150"
          >
            {activePanel === "openMonth" ? "Close" : summary && !summary.isClosed ? "Open next month" : "Set monthly petty cash"}
          </button>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between text-xs text-secondary mb-1.5">
          <span>PKR 0</span>
          <span>Available {hasData ? money(financials.availableCash) : "—"}</span>
        </div>
        <div className="h-3.5 rounded-full bg-surface-container-high overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${hasData ? pctUsedRaw : 0}%` }} />
        </div>
        <div className="flex flex-wrap items-center justify-between mt-2.5 gap-2 text-sm">
          <span className="flex items-center gap-1.5 text-secondary"><span className={`w-2 h-2 rounded-full ${barColor}`} />Used {hasData ? money(financials.totalExpenses) : "—"}{hasData ? ` (${pctUsed}%)` : ""}</span>
          <span className="flex items-center gap-1.5 text-secondary"><span className="w-2 h-2 rounded-full bg-surface-container-high border border-outline-variant" />Remaining {hasData ? money(financials.remainingBalance) : "—"}</span>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-outline-variant flex flex-wrap gap-x-10 gap-y-4">
        <div>
          <p className="font-label-md text-label-md text-secondary">Monthly Allocation</p>
          <p className="font-headline-sm text-headline-sm text-on-surface mt-0.5">{hasData ? money(financials.openingBalance) : "—"}</p>
          <p className="text-xs text-secondary mt-0.5">{hasData ? (summary.openingBalanceSource === "CARRY_FORWARD" ? `Carried forward from ${prevMonthLabel(year, month)}` : "Manually set") : "No ledger open"}</p>
        </div>
        <div>
          <p className="font-label-md text-label-md text-secondary">Top-ups & Corrections</p>
          <p className={`font-headline-sm text-headline-sm mt-0.5 ${hasData && financials.netAdjustments < 0 ? "text-warning" : "text-on-surface"}`}>{hasData ? moneySigned(financials.netAdjustments) : "—"}</p>
          <p className="text-xs text-secondary mt-0.5">Net this month</p>
        </div>
        <div>
          <p className="font-label-md text-label-md text-secondary">Entries Logged</p>
          <p className="font-headline-sm text-headline-sm text-on-surface mt-0.5">{hasData ? summary.totalEntries : "—"}</p>
          <p className="text-xs text-secondary mt-0.5">this month</p>
        </div>
        <div>
          <p className="font-label-md text-label-md text-secondary">Needs Review</p>
          <p className={`font-headline-sm text-headline-sm mt-0.5 ${reviewCount > 0 ? "text-warning" : "text-on-surface"}`}>{reviewCount}</p>
          <p className="text-xs text-secondary mt-0.5">{reviewCount > 0 ? "flagged entries" : "all clear"}</p>
        </div>
      </div>

      {activePanel && (
        <div className="mt-5 pt-5 border-t border-outline-variant">
          <div className="bg-surface-container-low rounded-xl p-4 sm:p-5">
            {panelContent}
          </div>
        </div>
      )}
    </div>
  );
}

export default function PettyCash() {
  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(currentMonth);
  const [ledger, setLedger] = useState({ data: [], meta: {} });
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePanel, setActivePanel] = useState(null); // null | "adjustment" | "openMonth"
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("");
  const [category, setCategory] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [reviewCount, setReviewCount] = useState(0);
  const [page, setPage] = useState(1);
  const [preview, setPreview] = useState(null);
  const [editingRow, setEditingRow] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [adjustment, setAdjustment] = useState({ type: "TOP_UP", amount: "", reason: "" });
  const [adjusting, setAdjusting] = useState(false);
  const [openMonthForm, setOpenMonthForm] = useState({ newAmount: "", note: "" });
  const [openingMonth, setOpeningMonth] = useState(false);
  const { showToast } = useToast();
  const requestVersion = useRef(0);

  // A custom date range (dateFrom/dateTo, both real query params on
  // GET /petty-cash/entries) supersedes the year/month selector for the
  // ledger table only — it lets an admin search across months (e.g. every
  // FUEL entry in a quarter) without disturbing which month's balance the
  // hero card above is showing.
  const customRange = Boolean(dateFrom || dateTo);

  const load = useCallback(async () => {
    const version = ++requestVersion.current;
    setLoading(true); setError("");
    const params = new URLSearchParams({ page: String(page), limit: "100" });
    if (customRange) { if (dateFrom) params.set("dateFrom", dateFrom); if (dateTo) params.set("dateTo", dateTo); }
    else { params.set("year", String(year)); params.set("month", String(month)); }
    if (search.trim()) params.set("search", search.trim()); if (source) params.set("source", source); if (category) params.set("category", category);
    const reviewParams = new URLSearchParams({ year: String(year), month: String(month), needsReview: "true", page: "1", limit: "1" });
    try {
      const [entries, monthly, reviewQueue] = await Promise.all([
        swaggerPettyCashApi.listEntries(params.toString()),
        swaggerPettyCashApi.monthSummary(year, month),
        swaggerPettyCashApi.listEntries(reviewParams.toString()).catch(() => null),
      ]);
      if (version !== requestVersion.current) return;
      setLedger(normalizeLedger(entries)); setSummary(monthly);
      if (reviewQueue) { const meta = normalizeLedger(reviewQueue).meta; setReviewCount(Number(meta?.total ?? 0)); }
    } catch (err) {
      if (version !== requestVersion.current) return;
      setError(errorText(err)); setLedger({ data: [], meta: {} }); setSummary(null);
    } finally { if (version === requestVersion.current) setLoading(false); }
  }, [year, month, page, search, source, category, customRange, dateFrom, dateTo]);
  useEffect(() => { const timer = setTimeout(load, 250); return () => clearTimeout(timer); }, [load]);

  async function saveManual(payload) { await swaggerPettyCashApi.createEntry(payload); showToast("Manual petty-cash entry saved."); setPage(1); await load(); }
  async function confirmScan(uploadToken, payload) { await swaggerPettyCashApi.confirmScan(uploadToken, payload); showToast("Scanned receipt confirmed and added to the ledger."); setPage(1); await load(); }
  async function scanAutoCreated() { showToast("Receipt was already created by the backend."); setPage(1); await load(); }

  // Opens the next month: whatever's left in the currently open month is
  // carried forward automatically (the backend does this when `amount` is
  // omitted), and `newAmount` — this month's fresh allocation, if any — is
  // added on top via a TOP_UP adjustment so the two combine into the total
  // cash available for the new month. The very first ledger ever (no month
  // currently open) has nothing to carry forward, so its amount is set
  // directly as the opening balance instead.
  //
  // The backend has no first-class "monthly allocation" field distinct from
  // an ordinary top-up adjustment — carrying forward vs. allocating fresh
  // cash is a distinction this app maintains by how it calls the API, not
  // something the API tracks itself.
  async function handleOpenMonth({ year: openYear, month: openMonth, newAmount, note }) {
    const hadOpenLedger = Boolean(summary) && !summary.isClosed;
    let result;
    if (!hadOpenLedger) {
      result = await swaggerPettyCashApi.openMonth({ year: openYear, month: openMonth, amount: newAmount, ...(note ? { note } : {}) });
    } else {
      result = await swaggerPettyCashApi.openMonth({ year: openYear, month: openMonth, ...(note ? { note } : {}) });
      if (newAmount > 0) {
        const reason = note || `Monthly allocation for ${monthLabel(openYear, openMonth)}`;
        result = await swaggerPettyCashApi.adjustment(openYear, openMonth, { type: "TOP_UP", amount: newAmount, reason });
      }
    }
    setSummary(result);
    setYear(openYear); setMonth(openMonth); setPage(1);
    showToast(`${monthLabel(openYear, openMonth)} petty-cash ledger opened.`);
  }

  async function addAdjustment(event) {
    event.preventDefault();
    const amount = Number(adjustment.amount);
    if (!summary || summary.isClosed) { showToast("This petty-cash ledger is not open for adjustments.", "error"); return; }
    if (!Number.isFinite(amount) || amount <= 0 || !adjustment.reason.trim()) { showToast("Enter a positive amount and a reason.", "error"); return; }
    setAdjusting(true);
    try {
      const reason = adjustment.reason.trim();
      const updated = await swaggerPettyCashApi.adjustment(year, month, { type: adjustment.type, amount, reason });
      setSummary(updated);
      setAdjustment({ type: "TOP_UP", amount: "", reason: "" });
      setActivePanel(null);
      showToast("Petty-cash balance adjustment saved.");
      await load();
    } catch (err) {
      showToast(errorText(err), "error");
    } finally {
      setAdjusting(false);
    }
  }

  async function submitOpenMonth(event) {
    event.preventDefault();
    const hadOpenLedger = Boolean(summary) && !summary.isClosed;
    const target = hadOpenLedger ? nextMonthOf(year, month) : { year, month };
    const newAmountValue = openMonthForm.newAmount === "" ? 0 : Number(openMonthForm.newAmount);
    if (!Number.isFinite(newAmountValue) || newAmountValue < 0) { showToast("Enter a valid amount (0 or more).", "error"); return; }
    if (!hadOpenLedger && newAmountValue <= 0) { showToast("Enter the opening amount to start the very first ledger.", "error"); return; }
    setOpeningMonth(true);
    try {
      await handleOpenMonth({ year: target.year, month: target.month, newAmount: newAmountValue, note: openMonthForm.note.trim() });
      setOpenMonthForm({ newAmount: "", note: "" });
      setActivePanel(null);
    } catch (err) {
      showToast(errorText(err), "error");
    } finally {
      setOpeningMonth(false);
    }
  }

  function openEdit(row) {
    setEditingRow(row);
    setEditForm({
      amount: row.amount ?? "",
      category: row.category ?? "",
      description: row.description ?? "",
      supplier: row.supplier ?? "",
      entryDate: row.entryDate ?? "",
      paymentMethod: row.paymentMethod ?? "PETTY_CASH",
      staffId: row.staff?.id ?? "",
      notes: row.notes ?? "",
    });
  }
  async function saveEdit(event) {
    event.preventDefault();
    const amount = Number(editForm.amount);
    if (!Number.isFinite(amount) || amount <= 0 || !editForm.category || !editForm.description.trim() || !editForm.entryDate) {
      showToast("Complete amount, category, description, and entry date with valid values.", "error");
      return;
    }
    setSavingEdit(true);
    try {
      const payload = Object.fromEntries(
        Object.entries({ ...editForm, amount, description: editForm.description.trim(), supplier: editForm.supplier?.trim(), notes: editForm.notes?.trim() })
          .filter(([, value]) => value !== "" && value !== undefined && value !== null)
      );
      await swaggerPettyCashApi.updateEntry(editingRow.id, payload);
      showToast("Ledger entry updated.");
      setEditingRow(null); setEditForm(null);
      await load();
    } catch (err) {
      showToast(errorText(err), "error");
    } finally {
      setSavingEdit(false);
    }
  }

  async function deleteEntry(row) { if (!window.confirm("Delete this petty-cash entry? This cannot be undone.")) return; try { await swaggerPettyCashApi.deleteEntry(row.id); showToast("Entry deleted."); await load(); } catch (err) { showToast(errorText(err), "error"); } }
  async function approve(row) { try { await swaggerPettyCashApi.approveEntry(row.id); showToast("Entry approved."); await load(); } catch (err) { showToast(errorText(err), "error"); } }
  async function viewReceipt(row) { try { const file = await swaggerPettyCashApi.downloadReceipt(row.id); const url = URL.createObjectURL(file.blob); setPreview({ row, url }); } catch (err) { showToast(errorText(err), "error"); } }
  function exportCsv() { const headers = ["Date", "Source", "Staff", "Category", "Supplier", "Description", "Payment Method", "Amount", "Running Balance", "Needs Review"]; const lines = [headers, ...ledger.data.map((row) => [row.entryDate, row.source, row.staff?.name || row.createdBy?.name || "Admin", row.category, row.supplier || "", row.description, row.paymentMethod, row.amount, row.runningBalance, row.needsReview ? "YES" : "NO"])].map((line) => line.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")); const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }); downloadBlob({ blob }, `petty-cash-${year}-${String(month).padStart(2, "0")}.csv`); }

  const total = ledger.meta?.total ?? ledger.data.length;
  const rows = useMemo(() => ledger.data, [ledger.data]);
  // Real pagination metadata from the backend (PaginationMetaDto) — falls
  // back to the old "did this page come back full" guess only if a given
  // response happens not to include it.
  const hasPreviousPage = typeof ledger.meta?.hasPreviousPage === "boolean" ? ledger.meta.hasPreviousPage : page > 1;
  const hasNextPage = typeof ledger.meta?.hasNextPage === "boolean" ? ledger.meta.hasNextPage : rows.length >= 100;
  // Suppliers seen so far in this ledger view, offered back as autocomplete
  // suggestions in the New Entry drawer instead of retyping every time.
  const knownSuppliers = useMemo(
    () => [...new Set(ledger.data.map((row) => row.supplier).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [ledger.data]
  );

  const financials = useMemo(() => deriveFinancials(summary), [summary]);
  const locked = !summary || summary.isClosed;

  const adjustmentAmountValue = Number(adjustment.amount);
  const hasValidPreviewAmount = summary && Number.isFinite(adjustmentAmountValue) && adjustmentAmountValue > 0;
  const previewDelta = adjustment.type === "TOP_UP" ? adjustmentAmountValue : -adjustmentAmountValue;
  const previewBalance = hasValidPreviewAmount ? summary.remainingBalance + previewDelta : null;

  const hadOpenLedger = Boolean(summary) && !summary.isClosed;
  const openMonthTarget = hadOpenLedger ? nextMonthOf(year, month) : { year, month };
  const carriedForward = hadOpenLedger ? Number(summary?.remainingBalance ?? 0) : 0;
  const openMonthNewAmountValue = openMonthForm.newAmount === "" ? 0 : Number(openMonthForm.newAmount);
  const openMonthTotal = carriedForward + (Number.isFinite(openMonthNewAmountValue) ? openMonthNewAmountValue : 0);

  return <><TopBar breadcrumb={["Admin", "Petty Cash"]} actions={<><button onClick={exportCsv} disabled={!rows.length} className="hidden sm:block border border-outline-variant bg-surface-container-lowest text-on-surface px-4 py-2 rounded-lg font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150 disabled:opacity-50">Export</button><button onClick={() => setDrawerOpen(true)} disabled={locked} title={!summary ? "Open the selected petty-cash month first" : summary.isClosed ? "This petty-cash month is closed" : "New entry"} className="bg-primary-container text-on-primary px-4 py-2 rounded-lg font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150 disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed">New Entry</button></>} />
    <main className="flex-1 overflow-y-auto p-margin-page bg-background"><div className="max-w-container-max mx-auto space-y-stack-lg"><div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="font-display-lg text-display-lg text-on-surface">Unified Petty Cash Ledger</h2><p className="font-body-md text-body-md text-secondary mt-1">Live administrative and operational cash flow from the backend ledger.</p></div><div className="flex gap-2">
      {/* All 12 months are always selectable — which month has a ledger is
          driven by whichever one an admin has opened (via "Open next
          month"), not by today's calendar date. An admin can open a month
          ahead of schedule, and this selector needs to be able to reach it
          — capping the list at "today's real month" made an already-opened
          future month unreachable here. */}
      <select value={month} onChange={(e) => { setMonth(Number(e.target.value)); setPage(1); }} className="h-10 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest">{Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{new Date(2024, i, 1).toLocaleString("en-US", { month: "long" })}</option>)}</select><input min="2000" max={currentYear + 1} className="h-10 w-24 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest" type="number" value={year} onChange={(e) => { const next = Math.min(currentYear + 1, Math.max(2000, Number(e.target.value) || currentYear)); setYear(next); setPage(1); }} /></div></div>

      {summary?.isClosed && (
        <div className="rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3 flex items-start gap-3">
          <span className="material-symbols-outlined text-secondary text-[20px] mt-0.5">lock</span>
          <div>
            <p className="font-body-md text-body-md font-semibold text-on-surface">{monthLabel(year, month)} is closed</p>
            <p className="text-sm text-secondary mt-0.5">A later month has been opened, so this ledger is permanently read-only — new entries and adjustments are locked.</p>
          </div>
        </div>
      )}

      <CashPositionPanel
        summary={summary}
        financials={financials}
        year={year}
        month={month}
        reviewCount={reviewCount}
        activePanel={activePanel}
        onToggleAdjustment={() => setActivePanel((v) => (v === "adjustment" ? null : "adjustment"))}
        onToggleOpenMonth={() => setActivePanel((v) => (v === "openMonth" ? null : "openMonth"))}
        adjustmentDisabled={locked}
        panelContent={
          activePanel === "adjustment" ? (
            // Adjustments live inline in the panel that shows the balance they change,
            // expanding in place instead of routing to a separate tab that hides the
            // ledger — the same direct-manipulation idea as editing a row in place.
            <div className="max-w-xl">
              <p className="text-sm text-secondary">Top-ups add cash mid-month (e.g. emergency float); corrections reduce the balance (e.g. after a physical cash count). This saves directly to the backend and the balance above updates immediately — there's no separate history to browse here since the API doesn't provide one, only the current balance.</p>
              <form onSubmit={addAdjustment} className="flex flex-wrap items-start gap-3 mt-4">
                <select className="h-10 px-3 rounded-lg border border-outline-variant shrink-0" value={adjustment.type} onChange={(e) => setAdjustment({ ...adjustment, type: e.target.value })}>
                  <option value="TOP_UP">Top-up (adds)</option>
                  <option value="CORRECTION">Correction (subtracts)</option>
                </select>
                <input required type="number" min="0.01" step="0.01" placeholder="Amount" className="h-10 w-32 px-3 rounded-lg border border-outline-variant shrink-0" value={adjustment.amount} onChange={(e) => setAdjustment({ ...adjustment, amount: e.target.value })} />
                <input required placeholder="Reason (required)" className="h-10 flex-1 min-w-[180px] px-3 rounded-lg border border-outline-variant" value={adjustment.reason} onChange={(e) => setAdjustment({ ...adjustment, reason: e.target.value })} />
                <button disabled={adjusting} className="h-10 px-5 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:shadow-none shrink-0">{adjusting ? "Saving…" : "Save"}</button>
              </form>
              {hasValidPreviewAmount && (
                <p className="text-xs text-secondary mt-2.5">
                  {adjustment.type === "TOP_UP" ? "Adds" : "Subtracts"} {money(adjustmentAmountValue)} {adjustment.type === "TOP_UP" ? "to" : "from"} the balance — new closing balance ≈{" "}
                  <span className="font-mono-sm text-on-surface font-semibold">{money(previewBalance)}</span>
                </p>
              )}
            </div>
          ) : activePanel === "openMonth" ? (
            // Opening a month is the same direct-manipulation pattern as recording an
            // adjustment — it expands in the same panel instead of a separate slide-over,
            // right next to the balance it's about to replace.
            <div className="max-w-xl">
              <p className="text-sm text-secondary">
                {hadOpenLedger
                  ? `Carries forward what's left in ${monthLabel(year, month)} (${money(carriedForward)}) and starts a fresh ledger for ${monthLabel(openMonthTarget.year, openMonthTarget.month)}.`
                  : `Sets the opening amount and starts the very first ledger for ${monthLabel(openMonthTarget.year, openMonthTarget.month)}.`}
              </p>
              <form onSubmit={submitOpenMonth} className="flex flex-wrap items-start gap-3 mt-4">
                <input type="number" min="0" step="0.01" placeholder={hadOpenLedger ? "New allocation (optional)" : "Opening amount"} className="h-10 w-48 px-3 rounded-lg border border-outline-variant shrink-0" value={openMonthForm.newAmount} onChange={(e) => setOpenMonthForm({ ...openMonthForm, newAmount: e.target.value })} />
                <input placeholder="Note (optional)" className="h-10 flex-1 min-w-[180px] px-3 rounded-lg border border-outline-variant" value={openMonthForm.note} onChange={(e) => setOpenMonthForm({ ...openMonthForm, note: e.target.value })} />
                <button disabled={openingMonth} className="h-10 px-5 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:shadow-none shrink-0">
                  {openingMonth ? "Opening…" : `Open ${monthLabel(openMonthTarget.year, openMonthTarget.month)}`}
                </button>
              </form>
              {hadOpenLedger && (
                <p className="text-xs text-secondary mt-2.5">
                  Total available for {monthLabel(openMonthTarget.year, openMonthTarget.month)} ≈{" "}
                  <span className="font-mono-sm text-on-surface font-semibold">{money(openMonthTotal)}</span>
                </p>
              )}
            </div>
          ) : null
        }
      />

      {error && <div className="rounded-lg bg-error-container text-on-error-container px-4 py-3 flex items-center justify-between"><span>{error}</span><button onClick={load} className="font-semibold underline">Retry</button></div>}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-outline-variant bg-surface-container-low flex flex-wrap items-center gap-3">
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search description or supplier" className="flex-1 min-w-[220px] h-10 px-3 rounded-lg border border-outline-variant" />
              <select value={source} onChange={(e) => { setSource(e.target.value); setPage(1); }} className="h-10 px-3 rounded-lg border border-outline-variant"><option value="">All sources</option><option value="TASK">Task</option><option value="MANUAL">Manual</option></select>
              <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="h-10 px-3 rounded-lg border border-outline-variant"><option value="">All categories</option>{CATEGORIES.map((item) => <option key={item} value={item}>{titleCase(item)}</option>)}</select>
              {/* A single date range — "From" and "To" are labeled explicitly so it
                  reads as one control (search a period) rather than two stray date
                  boxes, and it's tinted to signal it's a special, cross-month filter
                  distinct from the plain single-value filters beside it. */}
              <div className="flex items-center gap-2 h-10 pl-3 pr-2 rounded-lg border border-primary/30 bg-primary-fixed/50 text-sm">
                <span className="material-symbols-outlined text-[16px] text-primary shrink-0">date_range</span>
                <span className="text-[11px] font-semibold text-primary/80 shrink-0">From</span>
                <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} className="bg-transparent focus:outline-none w-[124px] text-on-surface" />
                <span className="text-[11px] font-semibold text-primary/80 shrink-0">To</span>
                <input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} className="bg-transparent focus:outline-none w-[124px] text-on-surface" />
                {customRange && (
                  <button type="button" onClick={() => { setDateFrom(""); setDateTo(""); setPage(1); }} title="Clear date range" className="text-primary/70 hover:text-primary shrink-0">
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                )}
              </div>
            </div>
            {customRange && (
              <div className="px-4 py-2 bg-primary-fixed/40 border-b border-outline-variant text-xs text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px]">info</span>
                Showing a custom date range across months — the month/year selector above only controls the cash-position summary, not this table.
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left table-fixed">
                <colgroup>
                  <col className="w-[9%]" /><col className="w-[15%]" /><col className="w-[13%]" /><col className="w-[30%]" /><col className="w-[13%]" /><col className="w-[9%]" /><col className="w-[11%]" />
                </colgroup>
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant">
                    {["Date", "Staff", "Category", "Details", "Amount", "Status", "Action"].map((head) => <th key={head} className="py-3 px-4 font-label-md text-label-md text-secondary whitespace-nowrap">{head}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {loading ? (
                    <tr><td colSpan="7" className="py-12 text-center text-secondary">Loading live ledger…</td></tr>
                  ) : !rows.length ? (
                    <tr><td colSpan="7" className="py-12 text-center text-secondary">{error ? "Ledger unavailable." : "No backend entries match this period or filter."}</td></tr>
                  ) : (
                    rows.map((row) => {
                      const staff = row.staff?.name || row.createdBy?.name || "Admin";
                      const scanned = Boolean(row.receipt);
                      const { dayMonth, year } = dateParts(row.entryDate);
                      return (
                        <tr key={row.id} className={row.needsReview ? "bg-warning-container/30" : "hover:bg-surface-container-low"}>
                          <td className="py-3 px-4 align-top">
                            <div className="text-sm text-on-surface font-medium">{dayMonth}</div>
                            <div className="text-xs text-secondary/70">{year}</div>
                          </td>
                          <td className="py-3 px-4 align-top">
                            <div className="flex items-center gap-2.5">
                              <Avatar initials={initialsOf(staff)} size="w-7 h-7" />
                              <span className="text-sm font-medium text-on-surface break-words">{staff}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 align-top">
                            <span className={`inline-flex items-center gap-1.5 pl-1.5 pr-3 py-1 rounded-full text-xs font-semibold ${categoryStyleFor[row.category] || "bg-surface-container-high text-secondary"}`}>
                              <span className="material-symbols-outlined text-[15px]">{iconFor[row.category] || "receipt_long"}</span>
                              {row.category ? titleCase(row.category) : "—"}
                            </span>
                          </td>
                          <td className="py-3 px-4 align-top">
                            <p className="text-sm text-on-surface font-medium break-words">{row.description || "—"}</p>
                            {row.supplier && (
                              <p className="flex items-center gap-1 text-xs text-secondary mt-0.5 break-words">
                                <span className="material-symbols-outlined text-[13px] shrink-0">storefront</span>
                                {row.supplier}
                              </p>
                            )}
                            {row.reviewNote && <p className="text-xs text-error mt-1">{row.reviewNote}</p>}
                          </td>
                          <td className="py-3 px-4 text-right align-top">
                            <div className="font-mono-sm font-semibold text-on-surface whitespace-nowrap">{money(row.amount)}</div>
                            <div className="text-[11px] text-secondary whitespace-nowrap mt-0.5">Bal. {money(row.runningBalance)}</div>
                          </td>
                          <td className="py-3 px-4 align-top">
                            <div className="flex flex-col items-start gap-1">
                              {row.needsReview && (
                                <span className="inline-flex items-center gap-1 pl-1.5 pr-2 py-0.5 rounded-full text-[11px] font-semibold bg-warning-container text-on-warning-container whitespace-nowrap">
                                  <span className="material-symbols-outlined text-[12px]">flag</span>Review
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 text-[11px] text-secondary whitespace-nowrap">
                                <span className="material-symbols-outlined text-[13px]">{scanned ? "document_scanner" : "edit_note"}</span>
                                {scanned ? "Scanned" : "Manual"}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right align-top">
                            <div className="flex items-center justify-end gap-1">
                              {scanned && <button onClick={() => viewReceipt(row)} title="View receipt" className="p-2 rounded-full text-secondary hover:bg-primary-container/15 hover:text-primary active:scale-95 transition-all duration-150"><span className="material-symbols-outlined text-[18px]">receipt</span></button>}
                              {row.needsReview && <button onClick={() => approve(row)} className="text-xs font-semibold text-primary bg-primary-container/15 hover:bg-primary-container/25 px-3 py-1.5 rounded-full active:scale-[0.98] transition-all duration-150">Approve</button>}
                              <button onClick={() => openEdit(row)} disabled={locked} title={locked ? "This month is closed" : "Edit entry"} className="p-2 rounded-full text-secondary hover:bg-primary-container/15 hover:text-primary active:scale-95 transition-all duration-150 disabled:opacity-30 disabled:pointer-events-none"><span className="material-symbols-outlined text-[18px]">edit</span></button>
                              <button onClick={() => deleteEntry(row)} title="Delete entry" className="p-2 rounded-full text-secondary hover:bg-error-container hover:text-error active:scale-95 transition-all duration-150"><span className="material-symbols-outlined text-[18px]">delete</span></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2 text-sm text-secondary">
              <span>Showing {rows.length} of {total} backend entries{ledger.meta?.totalPages ? ` · Page ${page} of ${ledger.meta.totalPages}` : ""}</span>
              <div className="flex gap-2">
                <button disabled={!hasPreviousPage} onClick={() => setPage((value) => Math.max(1, value - 1))} className="px-3 py-1 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-low hover:border-outline transition-all duration-150 disabled:opacity-40">Previous</button>
                <button disabled={!hasNextPage} onClick={() => setPage((value) => value + 1)} className="px-3 py-1 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-low hover:border-outline transition-all duration-150 disabled:opacity-40">Next</button>
              </div>
            </div>
          </div>
    </div></main>
    <NewLedgerEntryDrawer defaultEntryDate={`${year}-${String(month).padStart(2, "0")}-01`} selectedYear={year} selectedMonth={month} maxEntryDate={todayIso} open={drawerOpen} onClose={() => setDrawerOpen(false)} onSave={saveManual} onScanExtract={swaggerPettyCashApi.extractReceipt} onScanConfirm={confirmScan} onScanAutoCreated={scanAutoCreated} suppliers={knownSuppliers} />
    <Modal open={!!editingRow} onClose={() => { setEditingRow(null); setEditForm(null); }} title="Edit ledger entry" subtitle={editingRow?.description} footer={<><button onClick={() => { setEditingRow(null); setEditForm(null); }} className="flex-1 h-10 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline active:scale-[0.99] transition-all duration-150">Cancel</button><button form="edit-entry-form" disabled={savingEdit} className="flex-1 h-10 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:shadow-none">{savingEdit ? "Saving…" : "Save changes"}</button></>}>
      {editForm && (
        <form id="edit-entry-form" onSubmit={saveEdit} className="space-y-4">
          <div><label className="text-sm font-medium">Amount (PKR) *</label><input required type="number" min="0.01" step="0.01" className="w-full h-10 px-3 mt-1 rounded-lg border border-outline-variant font-mono-sm" value={editForm.amount} onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })} /></div>
          <div><label className="text-sm font-medium">Category *</label><select required className="w-full h-10 px-3 mt-1 rounded-lg border border-outline-variant" value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}><option value="">Select category</option>{CATEGORIES.map((c) => <option key={c} value={c}>{titleCase(c)}</option>)}</select></div>
          <div><label className="text-sm font-medium">Description *</label><textarea required className="w-full p-3 mt-1 rounded-lg border border-outline-variant min-h-[70px]" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} /></div>
          <div><label className="text-sm font-medium">Supplier</label><input className="w-full h-10 px-3 mt-1 rounded-lg border border-outline-variant" value={editForm.supplier} onChange={(e) => setEditForm({ ...editForm, supplier: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium">Entry date *</label><input required type="date" max={todayIso} className="w-full h-10 px-3 mt-1 rounded-lg border border-outline-variant" value={editForm.entryDate} onChange={(e) => setEditForm({ ...editForm, entryDate: e.target.value })} /></div>
            <div><label className="text-sm font-medium">Payment method</label><select className="w-full h-10 px-3 mt-1 rounded-lg border border-outline-variant" value={editForm.paymentMethod} onChange={(e) => setEditForm({ ...editForm, paymentMethod: e.target.value })}><option value="PETTY_CASH">Petty Cash</option><option value="BANK_TRANSFER">Bank Transfer</option></select></div>
          </div>
          <div><label className="text-sm font-medium">Notes</label><textarea className="w-full p-3 mt-1 rounded-lg border border-outline-variant min-h-[60px]" value={editForm.notes} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} /></div>
        </form>
      )}
    </Modal>
    <Modal open={!!preview} onClose={() => { if (preview) URL.revokeObjectURL(preview.url); setPreview(null); }} title="Receipt preview" subtitle={preview?.row?.supplier || "Receipt"} footer={<button onClick={() => { if (preview) URL.revokeObjectURL(preview.url); setPreview(null); }} className="flex-1 h-10 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150">Close</button>}>{preview && <div className="max-h-[65vh] overflow-auto flex justify-center bg-surface-container-low rounded-lg p-3">{preview.url.endsWith(".pdf") ? <a href={preview.url} target="_blank" rel="noreferrer" className="text-primary underline">Open receipt PDF</a> : <img src={preview.url} alt="Receipt" className="max-w-full object-contain" />}</div>}</Modal>
  </>;
}
