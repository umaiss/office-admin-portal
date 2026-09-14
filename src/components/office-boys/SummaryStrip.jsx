import React from "react";
import { km, money } from "../../pages/office-boys/format.js";
import StatTile from "../dashboard/StatTile.jsx";

const STATUS_SEGMENTS = [
  { key: "onTask", label: "On Task", color: "#c81e3a" },
  { key: "available", label: "Available", color: "#16a34a" },
  { key: "offline", label: "Offline", color: "#9ca3af" },
];

// Total/On Task/Available/Offline are one composition, not four separate
// facts — a segmented bar + legend (same "show the real shape of the data"
// idea as the Dashboard's Petty Cash Health gauge) reads it at a glance
// instead of making the reader add up four boxes themselves.
function TeamStatusCard({ summary, loading }) {
  const total = summary?.total ?? 0;
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-5 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-headline-sm text-headline-sm text-on-surface">Team Status</p>
          <p className="text-xs text-secondary mt-0.5">Live office-boy availability</p>
        </div>
        <span className="w-9 h-9 rounded-full bg-info-container text-info flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[18px]">groups</span>
        </span>
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="font-display-lg text-display-lg text-on-surface">{loading ? "…" : total}</span>
        <span className="text-secondary text-sm">total office boys</span>
      </div>

      <div className="mt-4 h-2.5 rounded-full overflow-hidden bg-surface-container-high flex">
        {loading
          ? null
          : STATUS_SEGMENTS.map((seg) => {
              const value = Number(summary?.[seg.key] ?? 0);
              const pct = total > 0 ? (value / total) * 100 : 0;
              return pct > 0 ? (
                <div key={seg.key} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${pct}%`, backgroundColor: seg.color }} />
              ) : null;
            })}
      </div>

      <div className="mt-4 space-y-2 pt-3 border-t border-outline-variant flex-1">
        {STATUS_SEGMENTS.map((seg) => (
          <div key={seg.key} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-secondary">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
              {seg.label}
            </span>
            <span className="font-mono-sm text-on-surface font-semibold">{loading ? "…" : summary?.[seg.key] ?? 0}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Team-status composition card + three activity stat tiles, at the top of the unified Office Boys workspace. */
export default function SummaryStrip({ summary, loading }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
      <div className="lg:col-span-4">
        <TeamStatusCard summary={summary} loading={loading} />
      </div>
      <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatTile title="Today's Tasks" value={loading ? "…" : summary?.todaysTasks ?? 0} icon="task_alt" tone="neutral" />
        <StatTile title="Today's Distance" value={loading ? "…" : km(summary?.todaysDistanceMeters)} icon="route" tone="neutral" />
        <StatTile title="Today's Expenses" value={loading ? "…" : money(summary?.todaysExpenses)} icon="payments" tone="warning" />
      </div>
    </div>
  );
}
