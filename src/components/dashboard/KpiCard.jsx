import React from "react";

// Semantic icon treatment per KPI "tone" — keeps red reserved for things that
// are actually brand/primary actions rather than painting every card red.
const TONE = {
  neutral: "bg-info-container text-info",
  success: "bg-success-container text-success",
  warning: "bg-warning-container text-warning",
  danger: "bg-error-container text-error",
  brand: "bg-primary-container/10 text-primary",
};

/**
 * Reusable KPI card used on the dashboard.
 *
 * Props:
 * - title: label shown at the top (e.g. "Active Office Boys")
 * - value: the big number/value (e.g. "12", "Rs. 4,500")
 * - icon: material symbol icon name (e.g. "groups")
 * - tone: "neutral" | "success" | "warning" | "danger" | "brand" — colors the icon chip
 * - trend: optional { direction: "up"|"down", label: "+12% vs yesterday" }
 * - support: optional small supporting line under the value
 * - bars: optional array of tailwind height classes for a mini sparkline
 */
export default function KpiCard({ title, value, icon, tone = "neutral", trend, support, bars }) {
  const trendTone = trend?.direction === "down" ? "text-error" : "text-success";
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg shadow-sm hover:shadow-md hover:border-outline transition-shadow duration-200">
      <div className="flex justify-between items-start mb-4">
        <span className="font-label-md text-label-md text-secondary">{title}</span>
        <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${TONE[tone] || TONE.neutral}`}>
          <span className="material-symbols-outlined text-[18px]">{icon}</span>
        </span>
      </div>
      <div className="flex items-end gap-2 flex-wrap">
        <div className="font-headline-lg text-headline-lg text-on-surface">{value}</div>
        {trend && (
          <span className={`flex items-center gap-0.5 text-xs font-semibold mb-1 ${trendTone}`}>
            <span className="material-symbols-outlined text-[14px]">{trend.direction === "down" ? "trending_down" : "trending_up"}</span>
            {trend.label}
          </span>
        )}
      </div>
      {support && <p className="text-xs text-secondary mt-1.5">{support}</p>}
      {bars && (
        <div className="h-10 w-full mt-3 flex items-end gap-1">
          {bars.map((barHeight, index) => {
            const isLast = index === bars.length - 1;
            return <div key={index} className={`w-1/6 rounded-t-[3px] ${barHeight} ${isLast ? "bg-primary opacity-80" : "bg-surface-container-high"}`} />;
          })}
        </div>
      )}
    </div>
  );
}
