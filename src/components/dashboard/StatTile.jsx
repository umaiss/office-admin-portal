import React from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

const TONE = {
  neutral: "bg-info-container text-info",
  success: "bg-success-container text-success",
  warning: "bg-warning-container text-warning",
  brand: "bg-primary-container/10 text-primary",
};

/**
 * Slim stat tile — label, value, trend, and (when there's a real
 * time-series behind it) a small area-chart sparkline. Deliberately
 * lighter-weight than a full KPI card so a row of these doesn't read as
 * four identical boxes.
 */
export default function StatTile({ title, value, icon, tone = "neutral", trend, caption, sparkline, sparkColor = "#af101a" }) {
  const trendTone = trend?.direction === "down" ? "text-error" : "text-success";
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm px-5 py-4 flex items-center gap-4">
      <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${TONE[tone] || TONE.neutral}`}>
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-label-md text-label-md text-secondary truncate">{title}</p>
        <div className="flex items-baseline gap-2">
          <span className="font-headline-md text-headline-md text-on-surface">{value}</span>
          {trend && (
            <span className={`flex items-center gap-0.5 text-xs font-semibold ${trendTone}`}>
              <span className="material-symbols-outlined text-[13px]">{trend.direction === "down" ? "trending_down" : "trending_up"}</span>
              {trend.label}
            </span>
          )}
        </div>
        {caption && <p className="text-xs text-secondary mt-0.5 truncate">{caption}</p>}
      </div>
      {sparkline && sparkline.length > 1 && (
        <div className="w-16 h-9 shrink-0 hidden sm:block">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparkline} margin={{ top: 2, bottom: 2 }}>
              <defs>
                <linearGradient id={`spark-${title}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={sparkColor} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={sparkColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="v" stroke={sparkColor} strokeWidth={1.75} fill={`url(#spark-${title})`} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
