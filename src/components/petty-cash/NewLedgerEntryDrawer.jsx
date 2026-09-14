import { useEffect, useRef, useState } from "react";

const inputClass = "w-full h-10 px-3 border border-outline-variant rounded-lg bg-surface-container-lowest focus:outline-none focus:border-primary font-body-md text-body-md transition-colors duration-150";
const labelClass = "font-label-md text-label-md text-on-surface-variant font-medium";
const CATEGORIES = ["TRANSPORT", "FUEL", "OFFICE_SUPPLIES", "COURIER", "MAINTENANCE_REPAIRS", "UTILITIES", "MEALS_REFRESHMENTS", "PRINTING_STATIONERY", "GUEST_HOSPITALITY", "MISCELLANEOUS", "OTHER"];
const emptyManual = { amount: "", category: "", description: "", supplier: "", entryDate: new Date().toISOString().slice(0, 10), paymentMethod: "PETTY_CASH", staffId: "", linkedTaskId: "", notes: "" };
const emptyScan = { amount: "", category: "", description: "", supplier: "", entryDate: "", paymentMethod: "PETTY_CASH", staffId: "", notes: "" };
const trimPayload = (payload) => Object.fromEntries(Object.entries(payload).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value]).filter(([, value]) => value !== "" && value !== undefined && value !== null));
const titleCase = (value) => (value || "").toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

export default function NewLedgerEntryDrawer({ open, onClose, initialTab = "manual", defaultEntryDate, selectedYear, selectedMonth, maxEntryDate, onSave, onScanExtract, onScanConfirm, onScanAutoCreated, suppliers = [] }) {
  const [tab, setTab] = useState(initialTab);
  const [form, setForm] = useState(emptyManual);
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (open) { setTab(initialTab); setForm(initialTab === "scan" ? { ...emptyScan, entryDate: defaultEntryDate || "" } : { ...emptyManual, entryDate: defaultEntryDate || emptyManual.entryDate }); setScanResult(null); setError(""); setCameraOpen(false); }
  }, [open, initialTab]);

  useEffect(() => () => stopCamera(), []);
  function stopCamera() { streamRef.current?.getTracks().forEach((track) => track.stop()); streamRef.current = null; setCameraOpen(false); }
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  function setExtracted(result) {
    const extracted = result?.extracted || {};
    setScanResult(result);
    setForm((current) => ({ ...current, amount: extracted.amount ?? current.amount, supplier: extracted.vendor ?? current.supplier, entryDate: extracted.date ?? current.entryDate, category: extracted.category ?? current.category, description: extracted.description ?? current.description }));
  }
  async function extract(file) {
    if (!file || !onScanExtract) return;
    setBusy(true); setError("");
    try { setExtracted(await onScanExtract(file)); } catch (err) { setError(err.message || "Receipt scan failed. Upload the receipt again or enter it manually."); } finally { setBusy(false); }
  }
  async function startCamera() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) { setError("Camera capture is not supported by this browser. You can upload the receipt file instead."); return; }
    try { streamRef.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); setCameraOpen(true); setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = streamRef.current; }, 0); } catch { setError("Camera permission was not granted. You can upload the receipt file instead."); }
  }
  async function capture() {
    const video = videoRef.current; if (!video || !video.videoWidth) { setError("The camera is not ready yet."); return; }
    const canvas = document.createElement("canvas"); canvas.width = video.videoWidth; canvas.height = video.videoHeight; canvas.getContext("2d").drawImage(video, 0, 0); stopCamera();
    await new Promise((resolve) => canvas.toBlob((blob) => { if (blob) extract(new File([blob], `receipt-${Date.now()}.jpg`, { type: "image/jpeg" })); resolve(); }, "image/jpeg", 0.92));
  }
  async function submit() {
    setError("");
    const autoCreated = tab === "scan" && scanResult?.status === "AUTO_CREATED";
    const required = ["amount", "category", "description", "entryDate"];
    const amount = Number(form.amount);
    const entryDate = String(form.entryDate || "").trim();
    const date = entryDate ? new Date(`${entryDate}T00:00:00`) : null;
    const sameSelectedMonth = date && (!selectedYear || (date.getFullYear() === Number(selectedYear) && date.getMonth() + 1 === Number(selectedMonth)));
    const notFuture = !date || !maxEntryDate || entryDate <= maxEntryDate;
    if (!autoCreated && (required.some((field) => !String(form[field] ?? "").trim()) || !Number.isFinite(amount) || amount <= 0)) { setError("Complete amount, category, description, and entry date with valid values."); return; }
    if (!autoCreated && !sameSelectedMonth) { setError("Entry date must belong to the selected petty-cash month."); return; }
    if (!autoCreated && !notFuture) { setError("Entry date cannot be in the future."); return; }
    if (tab === "scan" && !scanResult) { setError("Upload or capture a receipt first so it can be processed."); return; }
    if (tab === "scan" && scanResult.status === "NEEDS_REVIEW" && !scanResult.uploadToken) { setError("The backend did not return a review token. Upload the receipt again."); return; }
    setBusy(true);
    try { const payload = trimPayload({ ...form, amount, paymentMethod: form.paymentMethod }); if (tab === "scan" && scanResult.status === "AUTO_CREATED") await onScanAutoCreated?.(scanResult.entry); else if (tab === "scan") await onScanConfirm(scanResult.uploadToken, payload); else await onSave(payload); onClose?.(); } catch (err) { setError(err.message || "Unable to save this entry."); } finally { setBusy(false); }
  }
  return <>
    <div onClick={onClose} className={`fixed inset-0 bg-on-surface/20 backdrop-blur-sm z-50 transition-opacity ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`} />
    <aside className={`fixed top-0 right-0 h-full w-[480px] max-w-[94vw] bg-surface-container-lowest shadow-2xl z-50 transform transition-transform flex flex-col border-l border-outline-variant ${open ? "translate-x-0" : "translate-x-full"}`}>
      <div className="p-6 border-b border-outline-variant flex justify-between items-start"><div><h2 className="font-headline-md text-headline-md text-on-surface">New Ledger Entry</h2><p className="font-label-md text-label-md text-secondary mt-1">Record a real petty-cash expense or scan its receipt.</p></div><button onClick={onClose} className="w-8 h-8 rounded-full inline-flex items-center justify-center text-secondary hover:bg-surface-container-high hover:text-on-surface active:scale-95 transition-all duration-150"><span className="material-symbols-outlined">close</span></button></div>
      <div className="flex-1 overflow-y-auto p-6">
        {error && <div className="mb-4 rounded-lg bg-error-container text-on-error-container px-3 py-2 text-sm">{error}</div>}
        <div className="flex border-b border-outline-variant mb-6"><button onClick={() => { setTab("manual"); setForm({ ...emptyManual, entryDate: defaultEntryDate || emptyManual.entryDate }); setScanResult(null); }} className={`px-4 py-2 font-label-md text-label-md ${tab === "manual" ? "text-primary border-b-2 border-primary font-semibold" : "text-secondary"}`}>Manual</button><button onClick={() => { setTab("scan"); setForm({ ...emptyScan, entryDate: defaultEntryDate || "" }); }} className={`px-4 py-2 font-label-md text-label-md ${tab === "scan" ? "text-primary border-b-2 border-primary font-semibold" : "text-secondary"}`}>Scan Receipt</button></div>
        {tab === "scan" && <div className="space-y-4 mb-6"><div className="grid grid-cols-2 gap-3"><label className="h-24 border-2 border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center gap-1 text-secondary cursor-pointer hover:bg-surface-container-low hover:border-primary hover:text-primary transition-all duration-150"><input className="hidden" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => extract(e.target.files?.[0])} /><span className="material-symbols-outlined text-primary">upload_file</span><span className="text-xs mt-1">Choose receipt</span></label><button type="button" onClick={cameraOpen ? capture : startCamera} className="h-24 border-2 border-dashed border-outline-variant rounded-xl flex flex-col items-center justify-center gap-1 text-secondary hover:bg-surface-container-low hover:border-primary hover:text-primary transition-all duration-150"><span className="material-symbols-outlined text-primary">photo_camera</span><span className="text-xs mt-1">{cameraOpen ? "Capture photo" : "Use camera"}</span></button></div>{cameraOpen && <div className="rounded-xl overflow-hidden bg-black"><video ref={videoRef} autoPlay playsInline className="w-full aspect-video object-cover" /><button type="button" onClick={stopCamera} className="w-full h-9 bg-black text-white text-xs font-medium hover:opacity-90 transition-opacity duration-150">Cancel camera</button></div>}{scanResult && <div className={`rounded-lg px-3 py-2 text-sm ${scanResult.status === "NEEDS_REVIEW" ? "bg-warning-container text-on-warning-container" : "bg-success-container text-on-success-container"}`}>{scanResult.status === "NEEDS_REVIEW" ? `Receipt extracted; review the fields before confirming.${scanResult.reviewReason ? ` ${scanResult.reviewReason}` : ""}` : "Receipt was auto-created by the backend. Review the extracted fields and close when ready."}</div>}</div>}
        <div className="space-y-4"><div className="space-y-2"><label className={labelClass}>Amount (PKR) *</label><input className={`${inputClass} font-mono-sm`} type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => update("amount", e.target.value)} /></div><div className="space-y-2"><label className={labelClass}>Category *</label><select className={inputClass} value={form.category} onChange={(e) => update("category", e.target.value)}><option value="">Select category</option>{CATEGORIES.map((category) => <option key={category} value={category}>{titleCase(category)}</option>)}</select></div><div className="space-y-2"><label className={labelClass}>Description *</label><textarea className="w-full p-3 border border-outline-variant rounded-lg min-h-[80px]" value={form.description} onChange={(e) => update("description", e.target.value)} /></div><div className="space-y-2"><label className={labelClass}>Supplier</label><input className={inputClass} list="petty-cash-suppliers" placeholder="Search or add a supplier" value={form.supplier} onChange={(e) => update("supplier", e.target.value)} /><datalist id="petty-cash-suppliers">{suppliers.map((name) => <option key={name} value={name} />)}</datalist></div><div className="grid grid-cols-2 gap-4"><div className="space-y-2"><label className={labelClass}>Entry date *</label><input className={inputClass} type="date" value={form.entryDate} onChange={(e) => update("entryDate", e.target.value)} /></div><div className="space-y-2"><label className={labelClass}>Payment method</label><select className={inputClass} value={form.paymentMethod} onChange={(e) => update("paymentMethod", e.target.value)}><option value="PETTY_CASH">Petty Cash</option><option value="BANK_TRANSFER">Bank Transfer</option></select></div></div><div className="space-y-2"><label className={labelClass}>Staff ID (optional)</label><input className={inputClass} value={form.staffId} onChange={(e) => update("staffId", e.target.value)} placeholder="UUID" /></div>{tab === "manual" && <div className="space-y-2"><label className={labelClass}>Linked task ID (optional)</label><input className={inputClass} value={form.linkedTaskId} onChange={(e) => update("linkedTaskId", e.target.value)} placeholder="UUID" /></div>}<div className="space-y-2"><label className={labelClass}>Notes</label><textarea className="w-full p-3 border border-outline-variant rounded-lg min-h-[60px]" value={form.notes} onChange={(e) => update("notes", e.target.value)} /></div></div>
      </div>
      <div className="p-6 border-t border-outline-variant bg-surface-bright flex gap-3"><button onClick={onClose} className="flex-1 h-10 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline active:scale-[0.99] transition-all duration-150">Cancel</button><button disabled={busy} onClick={submit} className="flex-1 h-10 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:shadow-none">{busy ? "Processing…" : tab === "scan" ? (scanResult?.status === "AUTO_CREATED" ? "Done" : "Review & Confirm") : "Save Entry"}</button></div>
    </aside>
  </>;
}
