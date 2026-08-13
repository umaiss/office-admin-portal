import React, { useState } from "react";
import TopBar from "../components/layout/TopBar.jsx";
import KpiCard from "../components/dashboard/KpiCard.jsx";
import RecentActivity from "../components/dashboard/RecentActivity.jsx";
import QuickActions from "../components/dashboard/QuickActions.jsx";
import NewLedgerEntryDrawer from "../components/petty-cash/NewLedgerEntryDrawer.jsx";
import { downloadCsv } from "../utils/exportCsv.js";
import { useToast } from "../context/ToastContext.jsx";

const topTabs = [
  { label: "Dashboard", to: "/", end: true },
  { label: "Staff", to: "/office-boys" },
  { label: "Finance", to: "/petty-cash" },
];

const kpiData = [
  {
    title: "Active Office Boys",
    value: "12",
    icon: "groups",
    bars: ["h-1/3", "h-2/3", "h-1/2", "h-full", "h-4/5", "h-full"],
  },
  {
    title: "Tasks Completed Today",
    value: "45",
    icon: "task_alt",
    bars: ["h-3/4", "h-1/2", "h-2/3", "h-4/5", "h-full", "h-full"],
  },
  {
    title: "Today's Expenses",
    value: "Rs. 4,500",
    icon: "receipt_long",
    bars: ["h-1/4", "h-1/3", "h-1/4", "h-1/2", "h-3/4", "h-1/3"],
  },
  {
    title: "Remaining Petty Cash",
    value: "Rs. 85,000",
    icon: "account_balance_wallet",
    bars: ["h-full", "h-[95%]", "h-[90%]", "h-[85%]", "h-[80%]", "h-[75%]"],
  },
];

export default function Dashboard() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState("manual");
  const { showToast } = useToast();

  function openDrawer(tab) {
    setDrawerTab(tab);
    setDrawerOpen(true);
  }

  function handleExport() {
    downloadCsv(
      "dashboard-overview.csv",
      [
        { key: "metric", label: "Metric" },
        { key: "value", label: "Value" },
      ],
      kpiData.map((k) => ({ metric: k.title, value: k.value }))
    );
    showToast("Dashboard summary exported.");
  }

  return (
    <>
      <TopBar
        breadcrumb={["Admin", "Dashboard"]}
        tabs={topTabs}
        actions={
          <>
            <button
              onClick={() => openDrawer("manual")}
              className="hidden md:flex items-center gap-2 bg-primary-container text-on-primary px-4 py-2 rounded-lg font-label-md text-label-md uppercase hover:opacity-90 transition-opacity"
            >
              New Entry
            </button>
            <button
              onClick={handleExport}
              className="hidden md:flex items-center gap-2 border border-outline-variant text-on-surface px-4 py-2 rounded-lg font-label-md text-label-md uppercase hover:bg-surface-container-lowest transition-colors"
            >
              Export
            </button>
          </>
        }
      />
      <main className="flex-1 overflow-y-auto p-margin-page bg-background">
        <div className="max-w-container-max mx-auto space-y-stack-lg">
          {/* Page Header */}
          <div>
            <h1 className="font-display-lg text-display-lg text-on-surface">
              Overview
            </h1>
            <p className="font-body-md text-body-md text-secondary mt-1">
              Real-time ledger and operations summary.
            </p>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {kpiData.map((kpi) => (
              <KpiCard
                key={kpi.title}
                title={kpi.title}
                value={kpi.value}
                icon={kpi.icon}
                bars={kpi.bars}
              />
            ))}
          </div>

          {/* Lower Section: Timeline & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
            <RecentActivity />
            <QuickActions
              onAddExpense={() => openDrawer("manual")}
              onUploadReceipt={() => openDrawer("scan")}
            />
          </div>
        </div>
      </main>

      <NewLedgerEntryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        initialTab={drawerTab}
      />
    </>
  );
}
