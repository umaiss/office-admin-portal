import React from "react";

/**
 * Reusable KPI card used on the dashboard.
 *
 * Props:
 * - title: label shown at the top (e.g. "Active Office Boys")
 * - value: the big number/value (e.g. "12", "Rs. 4,500")
 * - icon: material symbol icon name (e.g. "groups")
 * - bars: array of tailwind height classes for the mini sparkline,
 *         e.g. ["h-1/3", "h-2/3", ...] - the LAST bar is always highlighted red
 */
export default function KpiCard({ title, value, icon, bars }) {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg shadow-[0_4px_6px_-2px_rgba(0,0,0,0.02)] hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)] transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <span className="font-label-md text-label-md text-secondary uppercase tracking-wider">
          {title}
        </span>
        <span className="material-symbols-outlined text-primary text-xl">
          {icon}
        </span>
      </div>
      <div className="font-headline-lg text-headline-lg text-on-surface">
        {value}
      </div>
      <div className="h-12 w-full mt-4 flex items-end gap-1">
        {bars.map((barHeight, index) => {
          const isLast = index === bars.length - 1;
          return (
            <div
              key={index}
              className={`w-1/6 rounded-t-sm ${barHeight} ${
                isLast
                  ? "bg-primary opacity-80"
                  : "bg-surface-container-high"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
