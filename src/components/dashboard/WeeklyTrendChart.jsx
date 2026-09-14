import React from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg px-3 py-2">
      <p className="font-body-md text-body-md font-semibold text-on-surface">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="font-label-md text-label-md text-secondary">
          {p.dataKey === "tasks" ? `${p.value} tasks completed` : `PKR ${Number(p.value).toLocaleString()} spent`}
        </p>
      ))}
    </div>
  );
}

/**
 * Real 7-day trend built from the same tasks/entries the KPI cards use —
 * not mock data. Per the design system: only ONE series gets the red
 * accent (expenses — the financial figure this dashboard is really about);
 * the secondary series (tasks) stays neutral gray with a thin line and a
 * faint fill, so the chart reads calm rather than two competing colors.
 */
export default function WeeklyTrendChart({ data = [] }) {
  return (
    <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-headline-sm text-headline-sm text-on-surface">7-Day Activity Trend</p>
          <p className="text-xs text-secondary mt-0.5">Tasks completed and petty-cash spend, last 7 days</p>
        </div>
        <div className="flex items-center gap-4 text-xs text-secondary">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-muted" />Tasks</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-error" />Expenses</span>
        </div>
      </div>
      <div className="h-56 mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="tasksFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#9ca3af" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#9ca3af" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="expensesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#c81e3a" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#c81e3a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#f0f0f0" strokeDasharray="0" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={{ stroke: "#e5e7eb" }} tickLine={false} />
            <YAxis yAxisId="tasks" hide domain={[0, "dataMax + 2"]} />
            <YAxis yAxisId="expenses" orientation="right" hide domain={[0, "dataMax + 500"]} />
            <Tooltip content={<TrendTooltip />} />
            <Area yAxisId="tasks" type="monotone" dataKey="tasks" stroke="#9ca3af" strokeWidth={1.5} fill="url(#tasksFill)" />
            <Area yAxisId="expenses" type="monotone" dataKey="expenses" stroke="#c81e3a" strokeWidth={2} fill="url(#expensesFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
