import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Avatar from "../../components/ui/Avatar.jsx";
import StatTile from "../../components/dashboard/StatTile.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import {
  MONTH_NAMES,
  YEARS,
  exportHoursSavedFile,
  formatHoursMinutes,
  getEmployeeStats,
  getHoursSaved,
  getMonthlyTrend,
  getTaskDistribution,
  getTaskLogs,
  getTaskLogsSummary,
  getTotalTimeLogged,
  listEmployees,
  seedMockAnalytics,
} from "../../services/employeesApi.js";
import EmployeeStatsModal from "../../components/employees/EmployeeStatsModal.jsx";
import AnalyticsCharts from "../../components/employees/AnalyticsCharts.jsx";
import AnalyticsTrackingTable from "../../components/employees/AnalyticsTrackingTable.jsx";

const RANK_COLORS = ["#af101a", "#c8382f", "#d8534b", "#617188", "#617188", "#617188", "#8f6f6c", "#8f6f6c", "#8f6f6c", "#8f6f6c"];

// Spotlight card for #1 — one real hero figure instead of a fourth identical
// bordered box, matching the Dashboard's "vary the presentation" direction.
function TopPerformerSpotlight({ employee, hours, loading }) {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6 flex flex-col items-center text-center justify-center h-full">
      <span className="text-[11px] uppercase tracking-wide font-semibold text-secondary">Top Performer</span>
      {loading ? (
        <div className="w-16 h-16 rounded-full bg-surface-container-high animate-pulse my-3" />
      ) : (
        <div className="w-16 h-16 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold text-xl my-3 shrink-0">
          {employee?.initials || "—"}
        </div>
      )}
      <p className="font-headline-md text-headline-md text-on-surface truncate max-w-full">
        {loading ? "Loading…" : employee?.name || "No data yet"}
      </p>
      <p className="text-sm text-secondary mt-1">{employee?.department || "—"}</p>
      <div className="mt-4 pt-4 border-t border-outline-variant w-full">
        <span className="font-display-lg text-display-lg text-primary">{loading ? "—" : hours ?? "—"}</span>
        <span className="text-secondary text-sm ml-1">hrs saved</span>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg px-3 py-2">
      <p className="font-body-md text-body-md font-semibold text-on-surface">{row.name}</p>
      <p className="font-label-md text-label-md text-secondary">{row.hoursSaved} hrs saved</p>
    </div>
  );
}

// Turns the Year/Month filter into the from/to ISO window GET
// /employees/hours-saved (and its export) accept.
function dateRangeFor(year, month) {
  if (!year) return {};
  const monthIndex = month ? MONTH_NAMES.indexOf(month) : -1;
  if (monthIndex >= 0) {
    const from = new Date(Date.UTC(Number(year), monthIndex, 1, 0, 0, 0)).toISOString();
    const to = new Date(Date.UTC(Number(year), monthIndex + 1, 0, 23, 59, 59, 999)).toISOString();
    return { from, to };
  }
  const from = new Date(Date.UTC(Number(year), 0, 1, 0, 0, 0)).toISOString();
  const to = new Date(Date.UTC(Number(year), 11, 31, 23, 59, 59, 999)).toISOString();
  return { from, to };
}

/**
 * Page order (top to bottom): header -> search/filters -> KPIs ->
 * every chart (ranking, then trend + distribution) -> every table
 * (tracking table, then leaderboard). Year/Month drive the real
 * hours-saved ranking (the API supports an optional date window);
 * the employee dropdown + search only scope the mock analytics preview
 * underneath, since the real API has no per-task/per-employee history
 * endpoint to filter against.
 */
export default function TopPerformers() {
  const { showToast } = useToast();

  // Top-10 ranking — real data from GET /employees/hours-saved, windowed
  // by the Year/Month filter.
  const [ranked, setRanked] = useState([]);
  const [rankingLoading, setRankingLoading] = useState(true);
  const [statsModal, setStatsModal] = useState(null);
  const [exporting, setExporting] = useState(false);

  // Filters
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [employeeFilter, setEmployeeFilter] = useState("");
  const [yearFilter, setYearFilter] = useState(String(YEARS[YEARS.length - 1]));
  const [monthFilter, setMonthFilter] = useState("");

  // MOCK analytics data (KPI, charts, tracking table) — see employeesApi.js
  const [totalTimeLogged, setTotalTimeLogged] = useState({ totalHours: 0, totalTasks: 0 });
  const [trendData, setTrendData] = useState([]);
  const [distributionData, setDistributionData] = useState([]);
  const [tableRows, setTableRows] = useState([]);
  const [tableView, setTableView] = useState("summary"); // "summary" | "raw"
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  const dateRange = useMemo(() => dateRangeFor(yearFilter, monthFilter), [yearFilter, monthFilter]);

  useEffect(() => {
    let cancelled = false;
    setRankingLoading(true);
    getHoursSaved(dateRange)
      .then(({ items }) => {
        if (!cancelled) setRanked(items);
      })
      .catch((err) => {
        if (!cancelled) showToast(err.message || "Couldn't load the hours-saved ranking.", "error");
      })
      .finally(() => {
        if (!cancelled) setRankingLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange]);

  useEffect(() => {
    listEmployees({ pageSize: 100 }).then(({ items }) => {
      setEmployees(items);
      seedMockAnalytics(items); // keep the mock preview names in sync with the real roster
    });
  }, []);

  const filters = useMemo(
    () => ({ employeeId: employeeFilter, year: yearFilter, month: monthFilter, search }),
    [employeeFilter, yearFilter, monthFilter, search]
  );

  useEffect(() => {
    let cancelled = false;
    setAnalyticsLoading(true);

    Promise.all([
      getTotalTimeLogged(filters),
      getMonthlyTrend({ year: filters.year || YEARS[YEARS.length - 1], employeeId: filters.employeeId }),
      getTaskDistribution({ year: filters.year, month: filters.month, employeeId: filters.employeeId }),
      tableView === "summary" ? getTaskLogsSummary(filters) : getTaskLogs(filters),
    ]).then(([time, trend, distribution, rows]) => {
      if (cancelled) return;
      setTotalTimeLogged(time);
      setTrendData(trend);
      setDistributionData(distribution);
      setTableRows(rows);
      setAnalyticsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [filters, tableView]);

  const totalHours = ranked.reduce((sum, e) => sum + (e.hoursSaved || 0), 0);
  const topEmployee = ranked[0];
  const avgHours = ranked.length ? Math.round(totalHours / ranked.length) : 0;

  const filtersActive =
    search || employeeFilter || monthFilter || yearFilter !== String(YEARS[YEARS.length - 1]);

  function resetFilters() {
    setSearch("");
    setEmployeeFilter("");
    setYearFilter(String(YEARS[YEARS.length - 1]));
    setMonthFilter("");
  }

  async function handleExport() {
    setExporting(true);
    try {
      await exportHoursSavedFile(dateRange);
      showToast("Downloaded hours-saved.xlsx");
    } catch (err) {
      showToast(err.message || "Couldn't export the workbook.", "error");
    } finally {
      setExporting(false);
    }
  }

  async function handleRowClick(employee) {
    setStatsModal({ loading: true, stats: null, employee });
    try {
      const stats = await getEmployeeStats(employee.id);
      setStatsModal({ loading: false, stats, employee });
    } catch (err) {
      setStatsModal(null);
      showToast(err.message || "Couldn't load stats.", "error");
    }
  }

  const chartData = [...ranked].reverse(); // horizontal bar chart reads bottom-up, so reverse for #1 on top

  return (
    <>
      {/* 1. Page Header */}
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="font-display-lg text-display-lg text-on-surface">
            Hours Saved
          </h1>
          <p className="font-body-md text-body-md text-secondary mt-1">
            Top 10 employees ranked by hours saved, plus filterable analytics across the whole team.
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={exporting}
          className="h-10 px-4 border border-outline-variant bg-surface-container-lowest text-on-surface rounded-lg font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline active:scale-[0.99] transition-all duration-150 flex items-center gap-2 disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-sm">download</span>
          {exporting ? "Exporting..." : "Export .xlsx"}
        </button>
      </div>

      {/* 2. Search & Filters — first thing under the header. Year/Month also
             window the real hours-saved ranking below; the employee dropdown
             and search only scope the mock analytics preview further down
             (the real API has no per-task filtering endpoint yet). */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-4 flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[220px] relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-[20px]">
            search
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by employee or task..."
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-outline-variant bg-surface-container-lowest focus:outline-none focus:border-primary font-body-md text-body-md transition-colors duration-150"
            type="text"
          />
        </div>
        <select
          value={employeeFilter}
          onChange={(e) => setEmployeeFilter(e.target.value)}
          className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface"
        >
          <option value="">All Employees</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface"
        >
          <option value="">All Years</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface"
        >
          <option value="">All Months</option>
          {MONTH_NAMES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        {filtersActive && (
          <button
            onClick={resetFilters}
            className="h-10 px-3 rounded-lg text-secondary hover:bg-surface-container-low transition-colors font-label-md text-label-md"
          >
            Reset
          </button>
        )}
      </section>

      {/* 3. KPI area — a spotlight hero for #1 plus three supporting stat
          tiles, instead of four identically-bordered boxes. */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-stretch">
        <div className="lg:col-span-3">
          <TopPerformerSpotlight employee={topEmployee} hours={topEmployee?.hoursSaved} loading={rankingLoading} />
        </div>
        <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-gutter">
          <StatTile title="Total Hours Saved (Top 10)" value={`${totalHours} hrs`} icon="military_tech" tone="brand" />
          <StatTile title="Avg Hours / Employee" value={`${avgHours} hrs`} icon="bar_chart" tone="neutral" />
          <StatTile
            title="Total Time Logged (preview)"
            value={formatHoursMinutes(totalTimeLogged.totalHours)}
            icon="schedule"
            tone="neutral"
          />
        </div>
      </div>

      {/* 4. Charts — ranking (real) first, then trend + distribution (preview) */}
      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant">
          <h3 className="font-headline-md text-headline-md text-on-surface font-bold">
            Hours Saved — Ranking
          </h3>
        </div>
        <div className="p-6">
          {rankingLoading ? (
            <div className="h-72 flex items-center justify-center text-secondary font-body-md text-body-md">
              Loading ranking...
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-secondary font-body-md text-body-md">
              No completed tasks in this date range yet.
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 24 }}>
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={140}
                    tick={{ fontSize: 12, fill: "#191c1e" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f2f4f6" }} />
                  <Bar dataKey="hoursSaved" radius={[0, 6, 6, 0]} barSize={18}>
                    {chartData.map((entry) => (
                      <Cell key={entry.id} fill={RANK_COLORS[entry.rank - 1] || "#8f6f6c"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      <AnalyticsCharts filters={filters} trendData={trendData} distributionData={distributionData} />

      {/* 5. Tables — the tracking table (preview) first, then the real leaderboard */}
      <AnalyticsTrackingTable
        view={tableView}
        onViewChange={setTableView}
        rows={tableRows}
        loading={analyticsLoading}
      />

      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant">
          <h3 className="font-headline-md text-headline-md text-on-surface font-bold">
            Leaderboard
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-bright border-b border-outline-variant font-label-md text-label-md text-secondary">
              <tr>
                <th className="py-3 px-6 font-medium">Rank</th>
                <th className="py-3 px-6 font-medium">Employee</th>
                <th className="py-3 px-6 font-medium">Department</th>
                <th className="py-3 px-6 font-medium text-right">Hours Saved</th>
                <th className="py-3 px-6 font-medium text-right">Tasks Completed</th>
              </tr>
            </thead>
            <tbody className="font-body-md text-body-md divide-y divide-outline-variant/50">
              {ranked.length === 0 && !rankingLoading && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-secondary">
                    No completed tasks in this date range yet.
                  </td>
                </tr>
              )}
              {ranked.map((employee) => (
                <tr
                  key={employee.id}
                  onClick={() => handleRowClick(employee)}
                  className="hover:bg-surface-container-low/30 transition-colors cursor-pointer"
                >
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-label-md text-label-md font-bold ${
                        employee.rank <= 3
                          ? "bg-primary-container text-on-primary"
                          : "bg-surface-container-high text-secondary"
                      }`}
                    >
                      {employee.rank}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <Avatar initials={employee.initials} />
                      <p className="font-medium text-on-surface">{employee.name}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-secondary">{employee.department || "—"}</td>
                  <td className="py-4 px-6 text-right font-mono-sm text-mono-sm font-semibold text-on-surface">
                    {employee.hoursSaved ?? "—"}
                  </td>
                  <td className="py-4 px-6 text-right text-secondary">{employee.tasksCompleted ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <EmployeeStatsModal
        open={!!statsModal}
        loading={!!statsModal?.loading}
        stats={statsModal?.stats}
        employee={statsModal?.employee}
        onClose={() => setStatsModal(null)}
      />
    </>
  );
}
