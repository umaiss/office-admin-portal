import React, { useEffect, useMemo, useState } from "react";
import { api, downloadBlob } from "../../lib/api.js";
import { extractRows, money, km } from "../../pages/office-boys/format.js";

const queryString = (filters) =>
  Object.entries(filters)
    .filter(([, value]) => value !== "" && value !== undefined && value !== null)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

const TABS = [
  { key: "rate", label: "Reimbursement Rate", icon: "payments" },
  { key: "reimbursements", label: "Reimbursements", icon: "receipt_long" },
  { key: "receipts", label: "Receipts & Settlements", icon: "fact_check" },
];

function toDateTimeLocal(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * Reimbursement Rate + Reimbursements + Receipts, all in one overlay,
 * reached from the Office Boys workspace. Wires up three backend
 * endpoints that had client functions in lib/api.js but no screen:
 *   GET/POST /admin/reimbursement-rates, DELETE /admin/reimbursement-rates/{id}
 *   GET /admin/reimbursements (+ /export)
 *   GET /admin/receipts
 */
export default function ReimbursementsView({ officeBoys, onClose }) {
  const [tab, setTab] = useState("rate");

  return (
    <div className="fixed inset-0 z-[60] bg-background flex flex-col">
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-outline-variant bg-surface-container-lowest shrink-0">
        <div>
          <p className="font-label-md text-label-md text-primary">All office boys</p>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">Reimbursements</h1>
        </div>
        <button
          onClick={onClose}
          className="h-10 w-10 flex items-center justify-center rounded-lg border border-outline-variant bg-surface-container-lowest text-secondary hover:bg-surface-container-low hover:text-on-surface hover:border-outline transition-all duration-150"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <div className="px-6 pt-4 border-b border-outline-variant bg-surface-container-lowest shrink-0">
        <div className="flex gap-1 max-w-container-max mx-auto w-full">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-lg font-label-md text-label-md font-medium border-b-2 transition-all duration-150 ${
                tab === t.key
                  ? "border-primary text-primary bg-surface"
                  : "border-transparent text-secondary hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-sm">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 max-w-container-max mx-auto w-full">
        {tab === "rate" && <RateTab />}
        {tab === "reimbursements" && <ReimbursementsTab officeBoys={officeBoys} />}
        {tab === "receipts" && <ReceiptsTab officeBoys={officeBoys} />}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Rate tab — GET/POST /admin/reimbursement-rates, DELETE .../{id}
// ---------------------------------------------------------------------------
function RateTab() {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ ratePerKm: "", effectiveFrom: "", note: "" });
  const [deletingId, setDeletingId] = useState(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await api.reimbursementRates();
      const rows = extractRows(res).slice();
      rows.sort((a, b) => new Date(b.effectiveFrom || 0) - new Date(a.effectiveFrom || 0));
      setRates(rows);
    } catch (e) {
      setError(e.message || "Unable to load the reimbursement rate history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const now = Date.now();
  const { current, scheduled, past } = useMemo(() => {
    let current = null;
    const scheduled = [];
    const past = [];
    rates.forEach((r) => {
      const t = new Date(r.effectiveFrom).getTime();
      if (Number.isNaN(t)) return past.push(r);
      if (t > now) scheduled.push(r);
      else if (!current || t > new Date(current.effectiveFrom).getTime()) {
        if (current) past.push(current);
        current = r;
      } else {
        past.push(r);
      }
    });
    return { current, scheduled, past };
  }, [rates, now]);

  async function handleSubmit(e) {
    e.preventDefault();
    const ratePerKm = Number(form.ratePerKm);
    if (!ratePerKm || ratePerKm <= 0) {
      setError("Enter a valid rate per kilometre.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const body = { ratePerKm };
      if (form.effectiveFrom) body.effectiveFrom = new Date(form.effectiveFrom).toISOString();
      if (form.note.trim()) body.note = form.note.trim();
      await api.createRate(body);
      setForm({ ratePerKm: "", effectiveFrom: "", note: "" });
      await load();
    } catch (e) {
      setError(e.message || "Unable to set the new rate.");
    } finally {
      setSaving(false);
    }
  }

  async function handleWithdraw(rate) {
    if (!window.confirm(`Withdraw the scheduled rate of Rs. ${rate.ratePerKm}/km effective ${new Date(rate.effectiveFrom).toLocaleString()}?`)) return;
    setDeletingId(rate.id);
    setError("");
    try {
      await api.deleteRate(rate.id);
      await load();
    } catch (e) {
      setError(e.message || "Unable to withdraw this scheduled rate.");
    } finally {
      setDeletingId(null);
    }
  }

  function RateRow({ rate, status }) {
    const statusStyle = {
      Current: "bg-emerald-50 text-emerald-700",
      Scheduled: "bg-surface-container-high text-on-surface-variant",
      Past: "bg-surface-container-high text-secondary",
    };
    return (
      <tr className="hover:bg-surface-container-low">
        <td className="px-6 py-4 font-semibold">Rs. {Number(rate.ratePerKm ?? rate.rate_per_km ?? 0).toFixed(2)}/km</td>
        <td className="px-6 py-4 text-secondary">{rate.effectiveFrom ? new Date(rate.effectiveFrom).toLocaleString() : "—"}</td>
        <td className="px-6 py-4 text-secondary">{rate.note || "—"}</td>
        <td className="px-6 py-4 text-secondary">{rate.createdBy?.name || rate.setBy?.name || rate.createdByName || "—"}</td>
        <td className="px-6 py-4">
          <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[status]}`}>{status}</span>
        </td>
        <td className="px-6 py-4">
          {status === "Scheduled" ? (
            <button
              onClick={() => handleWithdraw(rate)}
              disabled={deletingId === rate.id}
              className="text-error text-sm font-semibold hover:underline disabled:opacity-50"
            >
              {deletingId === rate.id ? "Withdrawing…" : "Withdraw"}
            </button>
          ) : (
            <span className="text-secondary text-sm">—</span>
          )}
        </td>
      </tr>
    );
  }

  return (
    <div className="space-y-4">
      {error && <div className="rounded-lg bg-error-container text-on-error-container p-3">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1 bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm">
          <p className="text-sm text-secondary">Current rate</p>
          {loading ? (
            <p className="mt-2 text-secondary">Loading…</p>
          ) : current ? (
            <>
              <p className="mt-1 text-3xl font-bold text-on-surface">
                Rs. {Number(current.ratePerKm ?? current.rate_per_km ?? 0).toFixed(2)}
                <span className="text-base font-normal text-secondary">/km</span>
              </p>
              <p className="mt-1 text-xs text-secondary">
                Effective since {current.effectiveFrom ? new Date(current.effectiveFrom).toLocaleDateString() : "—"}
              </p>
              {current.note && <p className="mt-2 text-sm text-on-surface-variant">{current.note}</p>}
            </>
          ) : (
            <p className="mt-2 text-secondary">No rate has been set yet.</p>
          )}
          {scheduled.length > 0 && (
            <p className="mt-3 text-xs text-primary">{scheduled.length} scheduled change{scheduled.length > 1 ? "s" : ""} upcoming.</p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm space-y-3">
          <p className="font-headline-md text-headline-md text-on-surface">Set a new rate</p>
          <p className="text-xs text-secondary">
            This appends a new rate rather than editing the current one, so past reports keep showing what they were paid at.
            Leave "Effective from" blank to apply immediately, or pick a future date/time to schedule the change.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1 text-sm text-secondary">
              Rate per km (Rs.)
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.ratePerKm}
                onChange={(e) => setForm((f) => ({ ...f, ratePerKm: e.target.value }))}
                className="h-10 px-3 rounded-lg border border-outline-variant bg-background"
                placeholder="e.g. 40"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-secondary">
              Effective from (optional)
              <input
                type="datetime-local"
                value={form.effectiveFrom}
                onChange={(e) => setForm((f) => ({ ...f, effectiveFrom: e.target.value }))}
                className="h-10 px-3 rounded-lg border border-outline-variant bg-background"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-secondary sm:col-span-1">
              Note (optional)
              <input
                value={form.note}
                onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                className="h-10 px-3 rounded-lg border border-outline-variant bg-background"
                placeholder="Why is this changing?"
              />
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-5 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Set rate"}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant">
          <p className="font-headline-md text-headline-md text-on-surface">Rate history</p>
          <p className="text-xs text-secondary mt-0.5">Every rate ever set, newest first. A rate applies to tasks that ended between its effective date and the next rate.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface font-label-md text-label-md text-secondary border-b border-outline-variant">
              <tr>
                {["Rate", "Effective from", "Note", "Set by", "Status", "Actions"].map((h) => (
                  <th key={h} className="px-6 py-4 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading ? (
                <tr><td colSpan={6} className="p-10 text-center text-secondary">Loading rate history…</td></tr>
              ) : rates.length ? (
                <>
                  {scheduled.map((r) => <RateRow key={r.id} rate={r} status="Scheduled" />)}
                  {current && <RateRow key={current.id} rate={current} status="Current" />}
                  {past.map((r) => <RateRow key={r.id} rate={r} status="Past" />)}
                </>
              ) : (
                <tr><td colSpan={6} className="p-10 text-center text-secondary">No rate has been set yet — use the form above.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Reimbursements tab — GET /admin/reimbursements (+ /export)
// ---------------------------------------------------------------------------
function ReimbursementsTab({ officeBoys }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [filters, setFilters] = useState({ officeBoyId: "", from: "", to: "" });

  async function load() {
    setLoading(true);
    setError("");
    try {
      const qs = queryString(filters);
      const res = await api.reimbursements(qs);
      setRows(extractRows(res));
    } catch (e) {
      setError(e.message || "Unable to load reimbursements.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.officeBoyId, filters.from, filters.to]);

  const setFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const total = useMemo(
    () => rows.reduce((sum, r) => sum + Number(r.amount ?? r.reimbursementAmount ?? r.totalAmount ?? 0), 0),
    [rows]
  );

  async function handleExport() {
    setExporting(true);
    setError("");
    try {
      const qs = queryString(filters);
      const result = await api.export(`/admin/reimbursements/export${qs ? `?${qs}` : ""}`);
      downloadBlob(result, "reimbursements.xlsx");
    } catch (e) {
      setError(e.message || "Unable to export reimbursements.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1 text-sm text-secondary">
          Office boy
          <select value={filters.officeBoyId} onChange={(e) => setFilter("officeBoyId", e.target.value)} className="h-10 px-3 rounded-lg border border-outline-variant bg-background min-w-40">
            <option value="">All office boys</option>
            {officeBoys.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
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
        <button
          onClick={handleExport}
          disabled={exporting || loading || !rows.length}
          className="ml-auto h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150 disabled:opacity-50"
        >
          {exporting ? "Exporting…" : "Export"}
        </button>
      </div>

      {error && <div className="rounded-lg bg-error-container text-on-error-container p-3">{error}</div>}

      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface font-label-md text-label-md text-secondary border-b border-outline-variant">
              <tr>
                {["Office boy", "Distance", "Amount", "Rate periods", "Period"].map((h) => (
                  <th key={h} className="px-6 py-4 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading ? (
                <tr><td colSpan={5} className="p-10 text-center text-secondary">Loading reimbursements…</td></tr>
              ) : rows.length ? (
                rows.map((r, i) => {
                  const name = r.officeBoy?.name || r.employee?.name || officeBoys.find((b) => String(b.id) === String(r.officeBoyId))?.name || "—";
                  const breakdown = r.breakdown || r.rateBreakdown || r.periods;
                  return (
                    <tr key={r.id ?? i} className="hover:bg-surface-container-low">
                      <td className="px-6 py-4 font-medium">{name}</td>
                      <td className="px-6 py-4 text-secondary">{km(r.distanceMeters ?? r.distance)}</td>
                      <td className="px-6 py-4 font-semibold">{money(r.amount ?? r.reimbursementAmount ?? r.totalAmount)}</td>
                      <td className="px-6 py-4 text-secondary text-xs">
                        {Array.isArray(breakdown) && breakdown.length
                          ? breakdown.map((b, bi) => (
                              <div key={bi}>
                                {km(b.distanceMeters ?? b.distance)} @ Rs. {b.ratePerKm ?? b.rate}/km
                              </div>
                            ))
                          : "—"}
                      </td>
                      <td className="px-6 py-4 text-secondary">
                        {r.from || r.periodFrom ? new Date(r.from || r.periodFrom).toLocaleDateString() : "—"}
                        {" – "}
                        {r.to || r.periodTo ? new Date(r.to || r.periodTo).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr><td colSpan={5} className="p-10 text-center text-secondary">No reimbursements match these filters.</td></tr>
              )}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr className="border-t border-outline-variant bg-surface">
                  <td className="px-6 py-3 font-semibold" colSpan={2}>Total</td>
                  <td className="px-6 py-3 font-bold">{money(total)}</td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Receipts tab — GET /admin/receipts (petty cash / settlement feed)
// ---------------------------------------------------------------------------
function ReceiptsTab({ officeBoys }) {
  const [rows, setRows] = useState([]);
  const [totals, setTotals] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ officeBoyId: "", from: "", to: "", hasReceipt: "", submitted: "" });
  const limit = 10;

  async function load() {
    setLoading(true);
    setError("");
    try {
      const qs = queryString({ ...filters, page, limit });
      const res = await api.adminReceipts(qs);
      const payload = res?.data ?? res;
      setRows(extractRows(res));
      setTotal(payload?.total ?? payload?.meta?.total ?? extractRows(res).length);
      setTotals(payload?.totals ?? payload?.summary ?? null);
    } catch (e) {
      setError(e.message || "Unable to load receipts.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters.officeBoyId, filters.from, filters.to, filters.hasReceipt, filters.submitted]);

  const setFilter = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-4">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm flex flex-wrap gap-4">
        <label className="flex flex-col gap-1 text-sm text-secondary">
          Office boy
          <select value={filters.officeBoyId} onChange={(e) => setFilter("officeBoyId", e.target.value)} className="h-10 px-3 rounded-lg border border-outline-variant bg-background min-w-40">
            <option value="">All office boys</option>
            {officeBoys.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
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
          Receipt
          <select value={filters.hasReceipt} onChange={(e) => setFilter("hasReceipt", e.target.value)} className="h-10 px-3 rounded-lg border border-outline-variant bg-background">
            <option value="">Any</option>
            <option value="true">Has receipt</option>
            <option value="false">Missing (chase list)</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-secondary">
          Submitted
          <select value={filters.submitted} onChange={(e) => setFilter("submitted", e.target.value)} className="h-10 px-3 rounded-lg border border-outline-variant bg-background">
            <option value="">Any</option>
            <option value="true">Submitted</option>
            <option value="false">Not submitted</option>
          </select>
        </label>
      </div>

      {totals && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(totals).map(([key, value]) => (
            <div key={key} className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4">
              <p className="text-xs text-secondary capitalize">{key.replace(/([A-Z])/g, " $1")}</p>
              <p className="mt-1 font-bold text-on-surface">{typeof value === "number" ? money(value) : String(value)}</p>
            </div>
          ))}
        </div>
      )}

      {error && <div className="rounded-lg bg-error-container text-on-error-container p-3">{error}</div>}

      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface font-label-md text-label-md text-secondary border-b border-outline-variant">
              <tr>
                {["Task", "Office boy", "Received", "Returned", "Net", "Receipt", "Submitted"].map((h) => (
                  <th key={h} className="px-6 py-4 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading ? (
                <tr><td colSpan={7} className="p-10 text-center text-secondary">Loading receipts…</td></tr>
              ) : rows.length ? (
                rows.map((r, i) => {
                  const name = r.officeBoy?.name || r.employee?.name || officeBoys.find((b) => String(b.id) === String(r.officeBoyId))?.name || "—";
                  const receiptUrl = r.receiptUrl || r.receipt?.url;
                  return (
                    <tr key={r.id ?? i} className="hover:bg-surface-container-low">
                      <td className="px-6 py-4">{r.title || r.description || r.taskId || "—"}</td>
                      <td className="px-6 py-4 font-medium">{name}</td>
                      <td className="px-6 py-4 text-secondary">{money(r.amountReceived ?? r.received)}</td>
                      <td className="px-6 py-4 text-secondary">{money(r.amountReturned ?? r.returned)}</td>
                      <td className="px-6 py-4 font-semibold">{money(r.netSpent ?? r.net)}</td>
                      <td className="px-6 py-4">
                        {receiptUrl ? (
                          <a href={receiptUrl} target="_blank" rel="noreferrer" className="text-primary text-sm font-semibold hover:underline">
                            View
                          </a>
                        ) : (
                          <span className="rounded-full px-2.5 py-1 text-xs bg-error-container text-on-error-container">Missing</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {r.submitted ? (
                          <span className="rounded-full px-2.5 py-1 text-xs bg-emerald-50 text-emerald-700">Submitted</span>
                        ) : (
                          <span className="rounded-full px-2.5 py-1 text-xs bg-surface-container-high text-secondary">Pending</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr><td colSpan={7} className="p-10 text-center text-secondary">No receipts match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 border-t border-outline-variant bg-surface flex items-center justify-between">
          <span className="text-secondary text-sm">{total} record{total === 1 ? "" : "s"}</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="h-8 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-low hover:border-outline transition-all duration-150 disabled:opacity-40">Previous</button>
            <span className="h-8 px-3 flex items-center text-sm text-secondary">Page {page} of {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="h-8 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-low hover:border-outline transition-all duration-150 disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
