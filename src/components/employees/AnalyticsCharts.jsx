import React from "react";
import StatusBadge from "../ui/StatusBadge.jsx";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const DONUT_COLORS = ["#af101a", "#49596e", "#5f5e5e", "#8f6f6c", "#c8382f", "#617188", "#d8534b", "#b7c8e1"];

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg px-3 py-2">
      <p className="font-body-md text-body-md font-semibold text-on-surface">{label}</p>
      <p className="font-label-md text-label-md text-secondary">{payload[0].value} tasks</p>
    </div>
  );
}

function DonutTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg px-3 py-2">
      <p className="font-body-md text-body-md font-semibold text-on-surface">{row.label}</p>
      <p className="font-label-md text-label-md text-secondary">{row.value} tasks</p>
    </div>
  );
}

/**
 * Monthly Trend (line) + Task Distribution (donut) — grouped with the
 * ranking bar chart in TopPerformers.jsx so every chart on the page sits
 * together, ahead of the tables. Reacts to the shared `filters` prop.
 */
export default function AnalyticsCharts({ filters, trendData, distributionData }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant">
          <div className="flex items-center gap-2">
            <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Monthly Trend</h3>
            <StatusBadge label="Preview data" color="amber" dot={false} />
          </div>
          <p className="font-label-md text-label-md text-secondary mt-1">
            Tasks logged per month{filters.employeeId ? " for the selected employee" : ""}. No backend
            endpoint exists for this yet, so this is illustrative mock data.
          </p>
        </div>
        <div className="p-6 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ left: -20 }}>
              <CartesianGrid stroke="#e4beba" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#5f5e5e" }} axisLine={{ stroke: "#e4beba" }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#5f5e5e" }} axisLine={false} tickLine={false} />
              <Tooltip content={<TrendTooltip />} />
              <Line type="monotone" dataKey="tasks" stroke="#af101a" strokeWidth={2.5} dot={{ r: 3, fill: "#af101a" }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant">
          <div className="flex items-center gap-2">
            <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Task Distribution</h3>
            <StatusBadge label="Preview data" color="amber" dot={false} />
          </div>
          <p className="font-label-md text-label-md text-secondary mt-1">
            {filters.employeeId ? "Breakdown by task type." : "Share of logged tasks by employee."}
          </p>
        </div>
        <div className="p-6">
          {distributionData.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-secondary font-body-md text-body-md">
              No task data for this selection.
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="h-56 w-56 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      dataKey="value"
                      nameKey="label"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={2}
                      stroke="#f7f9fb"
                      strokeWidth={2}
                    >
                      {distributionData.map((entry, i) => (
                        <Cell key={entry.label} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<DonutTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 w-full space-y-2">
                {distributionData.map((entry, i) => (
                  <div key={entry.label} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                    <span className="font-body-md text-body-md text-on-surface truncate flex-1">{entry.label}</span>
                    <span className="font-label-md text-label-md text-secondary">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
