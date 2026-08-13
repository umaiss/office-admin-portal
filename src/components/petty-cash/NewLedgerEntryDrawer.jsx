import React, { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext.jsx";

const inputClass =
  "w-full h-10 px-3 border border-outline-variant rounded focus:outline-none focus:border-primary font-body-md text-body-md";
const labelClass =
  "font-label-md text-label-md text-on-surface-variant font-medium";

const emptyForm = {
  amount: "",
  category: "",
  description: "",
  date: "",
  assignee: "",
  paymentMethod: "Petty Cash",
  linkedTask: "",
  notes: "",
  vendor: "",
};

/**
 * Slide-over "New Ledger Entry" panel with Manual / Scan Receipt tabs.
 *
 * Props:
 * - open, onClose: visibility control
 * - initialTab: "manual" | "scan" — which tab opens by default (Quick Actions
 *   on the Dashboard use this to jump straight to the relevant tab)
 * - onSave(entry): optional callback fired with the entered data when the
 *   user clicks Save — the Petty Cash ledger uses this to add a real row.
 */
export default function NewLedgerEntryDrawer({ open, onClose, initialTab = "manual", onSave }) {
  const [tab, setTab] = useState(initialTab);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setForm(emptyForm);
      setError("");
    }
  }, [open, initialTab]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleSave() {
    if (!form.amount || Number(form.amount) <= 0) {
      setError("Please enter a valid amount.");
      return;
    }
    if (!form.category) {
      setError("Please select a category.");
      return;
    }
    setError("");
    onSave?.(form);
    showToast("Ledger entry saved successfully.");
    onClose?.();
  }

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-on-surface/20 backdrop-blur-sm z-50 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />
      <div
        className={`fixed top-0 right-0 h-full w-[440px] max-w-[92vw] bg-surface-container-lowest shadow-2xl z-50 transform transition-transform duration-300 ease-in-out border-l border-outline-variant flex flex-col ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-outline-variant flex justify-between items-start shrink-0">
          <div>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              New Ledger Entry
            </h2>
            <p className="font-label-md text-label-md text-secondary">
              Scan a receipt to auto-fill details.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-surface-container-high flex items-center justify-center text-secondary transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">
              close
            </span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="flex items-center gap-2 bg-error-container text-on-error-container px-3 py-2 rounded-lg font-label-md text-label-md mb-4">
              <span className="material-symbols-outlined text-[18px]">
                error
              </span>
              {error}
            </div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-outline-variant mb-6">
            <button
              onClick={() => setTab("manual")}
              className={
                tab === "manual"
                  ? "px-4 py-2 font-label-md text-label-md uppercase text-primary border-b-2 border-primary font-semibold"
                  : "px-4 py-2 font-label-md text-label-md uppercase text-secondary hover:text-on-surface-variant transition-colors"
              }
            >
              Manual
            </button>
            <button
              onClick={() => setTab("scan")}
              className={
                tab === "scan"
                  ? "px-4 py-2 font-label-md text-label-md uppercase text-primary border-b-2 border-primary font-semibold"
                  : "px-4 py-2 font-label-md text-label-md uppercase text-secondary hover:text-on-surface-variant transition-colors"
              }
            >
              Scan Receipt
            </button>
          </div>

          {tab === "manual" ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className={labelClass}>Amount (Rs.)</label>
                <input
                  className={`${inputClass} font-mono-sm text-mono-sm`}
                  placeholder="0.00"
                  type="number"
                  value={form.amount}
                  onChange={(e) => update("amount", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Expense Category</label>
                <select
                  className={inputClass}
                  value={form.category}
                  onChange={(e) => update("category", e.target.value)}
                >
                  <option value="">Select category...</option>
                  <option value="fuel">Fuel</option>
                  <option value="food">Food &amp; Beverage</option>
                  <option value="supplies">Office Supplies</option>
                  <option value="courier">Courier</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Description</label>
                <textarea
                  className="w-full p-3 border border-outline-variant rounded focus:outline-none focus:border-primary min-h-[80px] font-body-md text-body-md"
                  placeholder="What was this expense for?"
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className={labelClass}>Date</label>
                  <input
                    className={inputClass}
                    type="date"
                    value={form.date}
                    onChange={(e) => update("date", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Assignee (Optional)</label>
                  <input
                    className={inputClass}
                    placeholder="Search staff..."
                    type="text"
                    value={form.assignee}
                    onChange={(e) => update("assignee", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Payment Method</label>
                <div className="flex gap-4 mt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      checked={form.paymentMethod === "Petty Cash"}
                      onChange={() => update("paymentMethod", "Petty Cash")}
                      className="text-primary focus:ring-primary"
                      name="payment_method"
                      type="radio"
                    />
                    <span className="text-body-md">Petty Cash</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      checked={form.paymentMethod === "Bank Transfer"}
                      onChange={() => update("paymentMethod", "Bank Transfer")}
                      className="text-primary focus:ring-primary"
                      name="payment_method"
                      type="radio"
                    />
                    <span className="text-body-md">Bank Transfer</span>
                  </label>
                </div>
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Linked Task (Optional)</label>
                <select
                  className={inputClass}
                  value={form.linkedTask}
                  onChange={(e) => update("linkedTask", e.target.value)}
                >
                  <option value="">Select task...</option>
                  <option value="1">Office Maintenance</option>
                  <option value="2">Client Visit</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Additional Notes</label>
                <textarea
                  className="w-full p-3 border border-outline-variant rounded focus:outline-none focus:border-primary min-h-[60px] font-body-md text-body-md"
                  placeholder="Any extra details..."
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <label className="border-2 border-dashed border-outline-variant rounded-xl p-8 flex flex-col items-center justify-center bg-surface-container-low hover:bg-surface-container-high transition-colors cursor-pointer group">
                <input
                  type="file"
                  accept="image/png,image/jpeg,application/pdf"
                  className="hidden"
                  onChange={() => showToast("Receipt uploaded — details auto-filled below.")}
                />
                <div className="w-12 h-12 rounded-full bg-primary-container/10 flex items-center justify-center text-primary mb-3 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-[32px]">
                    cloud_upload
                  </span>
                </div>
                <p className="font-label-md text-label-md text-on-surface font-semibold">
                  Click or drag receipt here
                </p>
                <p className="font-label-md text-label-md text-secondary mt-1">
                  PNG, JPG or PDF (max 5MB)
                </p>
              </label>
              <div className="space-y-4">
                <h3 className="font-label-md text-label-md uppercase text-secondary font-semibold">
                  Confirm Scanned Data
                </h3>
                <div className="space-y-2">
                  <label className={labelClass}>Amount (Rs.)</label>
                  <input
                    className={`${inputClass} font-mono-sm text-mono-sm`}
                    placeholder="0.00"
                    type="number"
                    value={form.amount}
                    onChange={(e) => update("amount", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Vendor / Merchant</label>
                  <input
                    className={inputClass}
                    placeholder="e.g. Shell Petrol Station"
                    type="text"
                    value={form.vendor}
                    onChange={(e) => update("vendor", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Category</label>
                  <select
                    className={inputClass}
                    value={form.category}
                    onChange={(e) => update("category", e.target.value)}
                  >
                    <option value="">Select category...</option>
                    <option value="fuel">Fuel</option>
                    <option value="food">Food &amp; Beverage</option>
                    <option value="supplies">Office Supplies</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>Date</label>
                  <input
                    className={inputClass}
                    type="date"
                    value={form.date}
                    onChange={(e) => update("date", e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-outline-variant bg-surface-bright flex gap-3 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 h-10 rounded-lg font-label-md text-label-md text-on-background border border-outline-variant hover:bg-surface-container-low transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 h-10 rounded-lg font-label-md text-label-md text-on-primary bg-primary-container hover:bg-primary transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">
              save
            </span>
            Save Entry
          </button>
        </div>
      </div>
    </>
  );
}
