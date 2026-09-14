import { useEffect, useState } from "react";

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const money = (value) => `PKR ${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const monthLabel = (year, month) => `${MONTH_NAMES[month - 1]} ${year}`;

function nextMonthOf(year, month) {
  return month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
}

/**
 * Slide-in drawer that starts a fresh monthly petty-cash ledger.
 *
 * Business rule: whatever cash is left over from the currently open month
 * is carried forward automatically, and this drawer only collects the NEW
 * cash being added on top of it for the month ahead — the two combine into
 * the new month's opening balance. There's no "carry forward OR set
 * manually" choice; carrying forward isn't optional, it just happens.
 *
 * `onOpenMonth({ year, month, newAmount, note })` is left to the parent to
 * turn into the actual API calls (open the month, then top it up if
 * `newAmount` is > 0) — this component only collects input.
 */
export default function OpenMonthDrawer({ open, onClose, currentYear, currentMonth, currentSummary, onOpenMonth }) {
  const hasOpenLedger = Boolean(currentSummary) && !currentSummary?.isClosed;
  const target = hasOpenLedger ? nextMonthOf(currentYear, currentMonth) : { year: currentYear, month: currentMonth };
  const carriedForward = hasOpenLedger ? Number(currentSummary?.remainingBalance ?? 0) : 0;

  const [newAmount, setNewAmount] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setNewAmount("");
      setNote("");
      setError("");
    }
  }, [open]);

  const newAmountValue = newAmount === "" ? 0 : Number(newAmount);
  const totalOpening = carriedForward + (Number.isFinite(newAmountValue) ? newAmountValue : 0);

  async function submit() {
    setError("");
    if (!Number.isFinite(newAmountValue) || newAmountValue < 0) { setError("Enter a valid amount (0 or more)."); return; }
    if (!hasOpenLedger && newAmountValue <= 0) { setError("Enter the opening amount to start the very first ledger."); return; }
    setBusy(true);
    try {
      await onOpenMonth({ year: target.year, month: target.month, newAmount: newAmountValue, note: note.trim() });
      onClose?.();
    } catch (err) {
      setError(err.message || "Unable to open this month.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div onClick={onClose} className={`fixed inset-0 bg-on-surface/20 backdrop-blur-sm z-50 transition-opacity ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`} />
    <aside className={`fixed top-0 right-0 h-full w-[480px] max-w-[94vw] bg-surface-container-lowest shadow-2xl z-50 transform transition-transform flex flex-col border-l border-outline-variant ${open ? "translate-x-0" : "translate-x-full"}`}>
      <div className="p-6 border-b border-outline-variant flex justify-between items-start">
        <div>
          <h2 className="font-headline-md text-headline-md text-on-surface">Open {monthLabel(target.year, target.month)}</h2>
          <p className="font-label-md text-label-md text-secondary mt-1">
            {hasOpenLedger
              ? `Carries forward what's left in ${monthLabel(currentYear, currentMonth)} and starts a fresh ledger`
              : "Sets the first month's allocation and starts the ledger"}
          </p>
        </div>
        <button onClick={onClose} className="w-8 h-8 rounded-full inline-flex items-center justify-center text-secondary hover:bg-surface-container-high hover:text-on-surface active:scale-95 transition-all duration-150 shrink-0">
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {error && <div className="rounded-lg bg-error-container text-on-error-container px-3 py-2 text-sm">{error}</div>}

        <div className="space-y-3">
          {hasOpenLedger && (
            <div className="rounded-xl border border-outline-variant bg-surface-container-low p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="font-body-md text-body-md font-semibold text-on-surface">Carried forward</span>
                  <p className="text-sm text-secondary mt-1">
                    Whatever's left in {monthLabel(currentYear, currentMonth)} — it closes to new entries once this month opens.
                  </p>
                </div>
                <span className="font-mono-sm whitespace-nowrap text-on-surface font-semibold shrink-0">{money(carriedForward)}</span>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-outline-variant p-4 focus-within:border-primary transition-colors">
            <label className="font-body-md text-body-md font-semibold text-on-surface">
              {hasOpenLedger ? "Monthly Allocation (new cash)" : "Opening amount"}
            </label>
            <p className="text-sm text-secondary mt-1">
              {hasOpenLedger
                ? "Added on top of the carried-forward balance above — recorded as a top-up adjustment."
                : `Sets exactly what ${monthLabel(target.year, target.month)} opens with.`}
            </p>
            <div className="flex items-center mt-3 h-10 rounded-lg border border-outline-variant focus-within:border-primary overflow-hidden">
              <span className="px-3 text-secondary font-mono-sm">PKR</span>
              <input
                type="number"
                min="0"
                step="0.01"
                autoFocus
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                placeholder="0.00"
                className="flex-1 h-full pr-3 font-mono-sm bg-transparent focus:outline-none"
              />
            </div>
          </div>

          {hasOpenLedger && (
            <div className="flex items-center justify-between rounded-xl bg-primary-container/10 px-4 py-3">
              <span className="font-label-md text-label-md text-on-surface-variant font-medium">Total available for {monthLabel(target.year, target.month)}</span>
              <span className="font-headline-sm text-headline-sm text-primary font-semibold">{money(totalOpening)}</span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="font-label-md text-label-md text-on-surface-variant font-medium">Month *</label>
          <select disabled value={`${target.year}-${target.month}`} className="w-full h-10 px-3 rounded-lg border border-outline-variant bg-surface-container-low text-on-surface disabled:opacity-80">
            <option value={`${target.year}-${target.month}`}>{monthLabel(target.year, target.month)}</option>
          </select>
          <p className="text-xs text-secondary">Months open in sequence, right after the ledger that's currently open.</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-label-md text-label-md text-on-surface-variant font-medium">Note</label>
            <span className="text-xs text-secondary">{note.length}/500</span>
          </div>
          <textarea
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. FY27 Q1 float, approved by finance"
            className="w-full p-3 border border-outline-variant rounded-lg min-h-[80px] bg-surface-container-lowest focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="p-6 border-t border-outline-variant bg-surface-bright flex gap-3">
        <button onClick={onClose} className="flex-1 h-10 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline active:scale-[0.99] transition-all duration-150">Cancel</button>
        <button type="button" onClick={submit} disabled={busy} className="flex-1 min-h-10 py-2 px-3 rounded-lg bg-primary-container text-on-primary font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:shadow-none text-sm leading-tight text-center">
          {busy ? "Opening…" : hasOpenLedger ? `Open month & close ${MONTH_NAMES[currentMonth - 1].slice(0, 3)} ${currentYear}` : "Open month"}
        </button>
      </div>
    </aside>
  </>;
}
