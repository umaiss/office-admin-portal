import React, { useEffect, useMemo, useState } from "react";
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
import {
  YEARS,
  formatHoursMinutes,
  getMonthlyTrend,
  getTaskDistribution,
  getTaskLogs,
  getTaskLogsSummary,
} from "../../services/employeesApi.js";

const DONUT_COLORS = ["#af101a", "#49596e", "#5f5e5e", "#8f6f6c", "#c8382f", "#617188", "#d8534b", "#b7c8e1"];
const ROWS_PER_PAGE = 6;

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-lg px-3 py-2">
      <p className="font-body-md text-body-md font-semibold text-on-surface">{label}</p>
      <p className="font-label-md text-label-md text-secondary">{payload[0].value} tasks</p>
    </div>
  );
}

function DonutTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-lg px-3 py-2">
      <p className="font-body-md text-body-md font-semibold text-on-surface">{row.label}</p>
      <p className="font-label-md text-label-md text-secondary">{row.value} tasks</p>
    </div>
  );
}

/**
 * Monthly Trend + Task Distribution charts and the Employee Analytics
 * Tracking table (Summary View / Raw Tasks toggle). Purely presentational —
 * the search/employee/year/month filters live one level up in
 * TopPerformers.jsx and are passed down here so there's a single filter
 * bar at the top of the page instead of a duplicate one per section.
 */
export default function AnalyticsTracking({ filters }) {
  const [page, setPage] = useState(1);
  const [view, setView] = useState("summary"); // "summary" | "raw"

  const [trendData, setTrendData] = useState([]);
  const [distributionData, setDistributionData] = useState([]);
  const [tableRows, setTableRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [filters, view]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    Promise.all([
      getMonthlyTrend({ year: filters.year || YEARS[YEARS.length - 1], employeeId: filters.employeeId }),
      getTaskDistribution({ year: filters.year, month: filters.month, employeeId: filters.employeeId }),
      view === "summary" ? getTaskLogsSummary(filters) : getTaskLogs(filters),
    ]).then(([trend, distribution, rows]) => {
      if (cancelled) return;
      setTrendData(trend);
      setDistributionData(distribution);
      setTableRows(rows);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [filters, view]);

  const totalPages = Math.max(1, Math.ceil(tableRows.length / ROWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = useMemo(
    () => tableRows.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE),
    [tableRows, currentPage]
  );

  return (
    <>
      {/* Monthly Trend + Task Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
          <div className="p-6 border-b border-outline-variant">
            <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Monthly Trend</h3>
            <p className="font-label-md text-label-md text-secondary mt-1">
              Tasks logged per month{filters.employeeId ? " for the selected employee" : ""}.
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
            <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Task Distribution</h3>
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

      {/* Employee Analytics Tracking */}
      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant flex flex-wrap justify-between items-center gap-3">
          <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Employee Analytics Tracking</h3>
          <div className="flex items-center gap-1 bg-surface-container-low rounded-lg p-1">
            <button
              onClick={() => setView("summary")}
              className={`h-8 px-3 rounded-md font-label-md text-label-md transition-colors ${
                view === "summary" ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-secondary"
              }`}
            >
              Summary View
            </button>
            <button
              onClick={() => setView("raw")}
              className={`h-8 px-3 rounded-md font-label-md text-label-md transition-colors ${
                view === "raw" ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-secondary"
              }`}
            >
              Raw Tasks
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-bright border-b border-outline-variant font-label-md text-label-md text-secondary">
              <tr>
                <th className="py-3 px-6 font-medium">Employee Name</th>
                <th className="py-3 px-6 font-medium">Year</th>
                <th className="py-3 px-6 font-medium">Month</th>
                {view === "raw" && <th className="py-3 px-6 font-medium">Task</th>}
                {view === "summary" && <th className="py-3 px-6 font-medium text-right">Total Tasks</th>}
                <th className="py-3 px-6 font-medium text-right">
                  {view === "summary" ? "Total Time Consumed" : "Time Consumed"}
                </th>
              </tr>
            </thead>
            <tbody className="font-body-md text-body-md divide-y divide-outline-variant/50">
              {loading && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-secondary">
                    Loading analytics...
                  </td>
                </tr>
              )}
              {!loading && pageRows.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-secondary">
                    No records match your filters.
                  </td>
                </tr>
              )}
              {!loading &&
                pageRows.map((row) => (
                  <tr
                    key={view === "summary" ? `${row.employeeId}-${row.year}-${row.month}` : row.id}
                    className="hover:bg-surface-container-low/30 transition-colors"
                  >
                    <td className="py-4 px-6 font-medium text-on-surface">{row.employeeName}</td>
                    <td className="py-4 px-6 text-secondary">{row.year}</td>
                    <td className="py-4 px-6">
                      <span className="text-primary font-semibold">{row.month}</span>
                    </td>
                    {view === "raw" && <td className="py-4 px-6 text-secondary">{row.task}</td>}
                    {view === "summary" && <td className="py-4 px-6 text-right text-secondary">{row.totalTasks}</td>}
                    <td className="py-4 px-6 text-right text-secondary">
                      {formatHoursMinutes(view === "summary" ? row.totalHours : row.hoursConsumed)}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-outline-variant bg-surface flex items-center justify-between">
          <div className="font-body-md text-body-md text-secondary">
            Showing {pageRows.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1}
            {" "}to {(currentPage - 1) * ROWS_PER_PAGE + pageRows.length} of {tableRows.length} records
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 rounded text-secondary hover:bg-surface-container-high transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(0, 7)
              .map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded font-label-md text-label-md flex items-center justify-center transition-colors ${
                    p === currentPage ? "bg-primary-container text-on-primary" : "text-secondary hover:bg-surface-container-high"
                  }`}
                >
                  {p}
                </button>
              ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 rounded text-secondary hover:bg-surface-container-high transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
