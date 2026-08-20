import React from "react";
import { km, money } from "../../pages/office-boys/format.js";

const TILES = [
  { key: "total", label: "Total Office Boys", icon: "groups", accent: false },
  { key: "onTask", label: "On Task", icon: "directions_run", accent: "border-l-primary" },
  { key: "available", label: "Available", icon: "check_circle", accent: "border-l-blue-500" },
  { key: "offline", label: "Offline", icon: "wifi_off", accent: "border-l-gray-400" },
  { key: "todaysTasks", label: "Today's Tasks", icon: "task_alt", accent: false },
  { key: "todaysDistanceMeters", label: "Today's Distance", icon: "route", accent: false, format: km },
  { key: "todaysExpenses", label: "Today's Expenses", icon: "payments", accent: false, format: money },
];

/** Compact KPI strip at the top of the unified Office Boys workspace. */
export default function SummaryStrip({ summary, loading }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
      {TILES.map((tile) => {
        const raw = summary?.[tile.key];
        const value = loading ? "…" : tile.format ? tile.format(raw) : raw ?? 0;
        return (
          <div
            key={tile.key}
            className={`bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-sm ${
              tile.accent ? `border-l-4 ${tile.accent}` : ""
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-md text-label-md text-secondary">{tile.label}</span>
              <span className="material-symbols-outlined text-secondary text-[18px]">{tile.icon}</span>
            </div>
            <div className="font-headline-md text-headline-md text-on-surface truncate">{value}</div>
          </div>
        );
      })}
    </div>
  );
}
