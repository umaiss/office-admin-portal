import { useCallback, useEffect, useMemo, useState } from "react";
import TopBar from "../components/layout/TopBar.jsx";
import CashHealthCard from "../components/dashboard/CashHealthCard.jsx";
import WeeklyTrendChart from "../components/dashboard/WeeklyTrendChart.jsx";
import StatTile from "../components/dashboard/StatTile.jsx";
import RecentActivity from "../components/dashboard/RecentActivity.jsx";
import QuickActions from "../components/dashboard/QuickActions.jsx";
import NewLedgerEntryDrawer from "../components/petty-cash/NewLedgerEntryDrawer.jsx";
import { SkeletonStatCards } from "../components/ui/Skeleton.jsx";
import { downloadCsv } from "../utils/exportCsv.js";
import { useToast } from "../context/ToastContext.jsx";
import { api, swaggerPettyCashApi } from "../lib/api.js";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const topTabs = [{ label: "Dashboard", to: "/", end: true }, { label: "Staff", to: "/office-boys" }, { label: "Finance", to: "/petty-cash" }];
const unwrapRows = (value, keys = ["rows", "items", "data"]) => { if (Array.isArray(value)) return value; for (const key of keys) if (Array.isArray(value?.[key])) return value[key]; return []; };
const dayKey = (value) => String(value || "").slice(0, 10);

/** Last 7 real calendar days (oldest first), filled with zeros where no
 * tasks/entries fall on a given day rather than fabricating a shape. */
function buildWeeklyTrend(tasks, entries) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({ key: d.toISOString().slice(0, 10), day: DAY_NAMES[d.getDay()] });
  }
  return days.map(({ key, day }) => ({
    day,
    tasks: tasks.filter((t) => t.status === "COMPLETED" && dayKey(t.completedAt || t.updatedAt || t.createdAt) === key).length,
    expenses: entries.filter((e) => dayKey(e.entryDate || e.createdAt) === key).reduce((sum, e) => sum + Number(e.amount || 0), 0),
  }));
}

export default function Dashboard() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState("manual");
  const [dashboard, setDashboard] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const load = useCallback(() => {
    let active = true;
    setDataLoading(true);
    setError("");
    const today = new Date();
    const todayKey = today.toISOString().slice(0, 10);
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    Promise.all([
      api.adminStats(),
      api.adminTasks("page=1&limit=100"),
      swaggerPettyCashApi.listEntries(`year=${year}&month=${month}&page=1&limit=100`),
      swaggerPettyCashApi.monthSummary(year, month),
    ])
      .then(([stats, taskPayload, ledgerPayload, summaryPayload]) => {
        if (!active) return;
        const tasks = unwrapRows(taskPayload);
        const entries = unwrapRows(ledgerPayload);
        const summary = summaryPayload?.summary || summaryPayload?.data || summaryPayload || {};
        const completedToday = tasks.filter((task) => task.status === "COMPLETED" && dayKey(task.completedAt || task.endedAt || task.updatedAt || task.createdAt) === todayKey).length;
        const expensesToday = entries.filter((entry) => dayKey(entry.entryDate || entry.createdAt) === todayKey).reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
        const statsObject = stats?.totals || stats?.data || stats || {};
        const activeOfficeBoys = statsObject.activeOfficeBoys ?? statsObject.activeOfficeBoyCount ?? statsObject.officeBoys?.active ?? "—";
        const weeklyTrend = buildWeeklyTrend(tasks, entries);
        const taskEvents = tasks.map((task) => ({
          id: `task-${task.id}`, kind: "task",
          timeValue: task.completedAt || task.updatedAt || task.createdAt,
          time: new Date(task.completedAt || task.updatedAt || task.createdAt).toLocaleString(),
          text: `${task.title || task.description || "Task"} — ${task.status || "Updated"}`,
          meta: task.employee?.name || task.officeBoy?.name || task.destination || "—",
          status: task.status,
        }));
        const cashEvents = entries.map((entry) => ({
          id: `cash-${entry.id}`, kind: "cash",
          timeValue: entry.entryDate || entry.createdAt,
          time: new Date(entry.entryDate || entry.createdAt).toLocaleString(),
          text: `Petty cash entry: PKR ${Number(entry.amount || 0).toLocaleString()}`,
          meta: entry.description || entry.supplier || entry.category || "—",
          status: entry.needsReview ? "NEEDS_REVIEW" : (entry.source || "MANUAL"),
        }));
        setDashboard({
          summary,
          weeklyTrend,
          activity: [...taskEvents, ...cashEvents].sort((a, b) => new Date(b.timeValue || 0) - new Date(a.timeValue || 0)).slice(0, 6),
          kpis: { activeOfficeBoys, completedToday, expensesToday },
        });
      })
      .catch((err) => active && setError(err.message || "Unable to load live dashboard data."))
      .finally(() => active && setDataLoading(false));
    return () => { active = false; };
  }, []);
  useEffect(() => load(), [load]);
  const retry = load;

  const tileData = useMemo(() => {
    if (!dashboard) return [];
    const { kpis, weeklyTrend } = dashboard;
    return [
      { title: "Active Office Boys", value: String(kpis.activeOfficeBoys), icon: "groups", tone: "neutral" },
      { title: "Tasks Completed Today", value: String(kpis.completedToday), icon: "task_alt", tone: "success", sparkline: weeklyTrend.map((d) => ({ v: d.tasks })), sparkColor: "#1e7d4f" },
      { title: "Today's Expenses", value: `PKR ${kpis.expensesToday.toLocaleString()}`, icon: "receipt_long", tone: "warning", sparkline: weeklyTrend.map((d) => ({ v: d.expenses })), sparkColor: "#b3620a" },
    ];
  }, [dashboard]);

  function openDrawer(tab) { setDrawerTab(tab); setDrawerOpen(true); }
  async function saveManualEntry(payload) {
    await swaggerPettyCashApi.createEntry(payload);
    showToast("Manual petty-cash entry saved.");
    load();
  }
  async function confirmScannedEntry(uploadToken, payload) {
    await swaggerPettyCashApi.confirmScan(uploadToken, payload);
    showToast("Scanned receipt confirmed and added to the ledger.");
    load();
  }
  async function scanAutoCreatedEntry() {
    showToast("Receipt was already created by the backend.");
    load();
  }
  function handleExport() {
    downloadCsv("dashboard-overview.csv", [{ key: "metric", label: "Metric" }, { key: "value", label: "Value" }], tileData.map((k) => ({ metric: k.title, value: k.value })));
    showToast("Dashboard summary exported.");
  }

  return (
    <>
      <TopBar
        breadcrumb={["Admin", "Dashboard"]}
        tabs={topTabs}
        actions={
          <>
            <button onClick={() => openDrawer("manual")} className="hidden md:flex items-center gap-2 bg-primary-container text-on-primary px-4 py-2 rounded-lg font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150">New Entry</button>
            <button onClick={handleExport} className="hidden md:flex items-center gap-2 border border-outline-variant bg-surface-container-lowest text-on-surface px-4 py-2 rounded-lg font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline transition-all duration-150">Export</button>
          </>
        }
      />
      <main className="flex-1 overflow-y-auto p-margin-page bg-background">
        <div className="max-w-container-max mx-auto space-y-stack-lg">
          <div>
            <h1 className="font-display-lg text-display-lg text-on-surface">Overview</h1>
            <p className="font-body-md text-body-md text-secondary mt-1">Live operations and petty-cash summary for {new Date().toLocaleDateString()}.</p>
          </div>

          {error && (
            <div className="rounded-xl border border-error-container bg-error-container/40 px-4 py-3 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-error text-[20px] mt-0.5">error_outline</span>
                <div>
                  <p className="font-body-md text-body-md font-semibold text-on-surface">Unable to load dashboard data</p>
                  <p className="text-sm text-secondary mt-0.5">Some information could not be retrieved. <span className="opacity-70">({error})</span></p>
                </div>
              </div>
              <button onClick={retry} className="shrink-0 h-8 px-3 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface text-sm font-medium hover:bg-surface-container-low transition-colors duration-150">Retry</button>
            </div>
          )}

          {/* Hero row: real trend chart + radial cash-health gauge, instead
              of a fourth flat KPI card repeating the petty-cash number. */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-stretch">
            <WeeklyTrendChart data={dashboard?.weeklyTrend || []} />
            <CashHealthCard summary={dashboard?.summary} />
          </div>

          {/* Compact stat tiles with real sparklines, not decorative bars */}
          {dataLoading ? <SkeletonStatCards count={3} /> : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter">
              {tileData.map((t) => <StatTile key={t.title} {...t} />)}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
            <RecentActivity events={dashboard?.activity || []} loading={dataLoading} />
            <QuickActions onAddExpense={() => openDrawer("manual")} onUploadReceipt={() => openDrawer("scan")} />
          </div>
        </div>
      </main>
      <NewLedgerEntryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        initialTab={drawerTab}
        defaultEntryDate={new Date().toISOString().slice(0, 10)}
        maxEntryDate={new Date().toISOString().slice(0, 10)}
        onSave={saveManualEntry}
        onScanExtract={swaggerPettyCashApi.extractReceipt}
        onScanConfirm={confirmScannedEntry}
        onScanAutoCreated={scanAutoCreatedEntry}
      />
    </>
  );
}
