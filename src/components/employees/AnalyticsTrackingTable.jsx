import React, { useMemo, useState, useEffect } from "react";
import { formatHoursMinutes } from "../../services/employeesApi.js";
import StatusBadge from "../ui/StatusBadge.jsx";

const ROWS_PER_PAGE = 6;

/**
 * Employee Analytics Tracking table (Summary View / Raw Tasks toggle).
 * Grouped with the other tables in TopPerformers.jsx, below every chart
 * on the page. Reacts to the shared `filters` prop.
 */
export default function AnalyticsTrackingTable({ view, onViewChange, rows, loading }) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [rows]);

  const totalPages = Math.max(1, Math.ceil(rows.length / ROWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = useMemo(
    () => rows.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE),
    [rows, currentPage]
  );

  return (
    <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
      <div className="p-6 border-b border-outline-variant flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2">
          <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Employee Analytics Tracking</h3>
          <StatusBadge label="Preview data" color="amber" dot={false} />
        </div>
        <div className="flex items-center gap-1 bg-surface-container-low rounded-lg p-1">
          <button
            onClick={() => onViewChange("summary")}
            className={`h-8 px-3 rounded-md font-label-md text-label-md transition-colors ${
              view === "summary" ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-secondary"
            }`}
          >
            Summary View
          </button>
          <button
            onClick={() => onViewChange("raw")}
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
          {" "}to {(currentPage - 1) * ROWS_PER_PAGE + pageRows.length} of {rows.length} records
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1 rounded-md text-secondary hover:bg-surface-container-high hover:text-on-surface transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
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
            className="p-1 rounded-md text-secondary hover:bg-surface-container-high hover:text-on-surface transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
      </div>
    </section>
  );
}
