import React from "react";
import Avatar from "../ui/Avatar.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";
import { elapsedSince, initials, km, money } from "../../pages/office-boys/format.js";

const STATUS_LABEL = { ON_TASK: "On Task", AVAILABLE: "Available", OFFLINE: "Offline" };

/**
 * Dense, sticky-header table — the primary "who's doing what" view.
 * Replaces the old large staff cards; a whole roster fits on screen without
 * heavy scrolling, and every row opens the same detail drawer.
 */
export default function OfficeBoysTable({ rows, loading, onSelect, onEdit, onToggleActive }) {
  return (
    <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden flex flex-col">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead className="bg-surface sticky top-0 z-10">
            <tr>
              {["Name", "Status", "Current Task", "Today's Distance", "Today's Tasks", "Today's Expenses", "Actions"].map(
                (h) => (
                  <th key={h} className="px-5 py-3 font-label-md text-label-md text-secondary border-b border-outline-variant whitespace-nowrap">
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-secondary">
                  Loading live office-boy roster…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-secondary">
                  No office boys match the current filters.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onSelect(row)}
                  className="hover:bg-surface-container-low transition-colors duration-150 cursor-pointer group"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar initials={initials(row.name)} alt={row.name} size="w-9 h-9" />
                      <div className="min-w-0">
                        <p className="font-medium text-on-surface truncate">{row.name}</p>
                        <p className="text-xs text-secondary truncate">{row.phone || row.email || "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge label={STATUS_LABEL[row.status]} />
                  </td>
                  <td className="px-5 py-3 max-w-[220px]">
                    {row.task ? (
                      <div className="min-w-0">
                        <p className="truncate text-on-surface">{row.currentTaskLabel}</p>
                        <p className="text-xs text-secondary">{elapsedSince(row.task.startedAt || row.task.createdAt)} elapsed</p>
                      </div>
                    ) : (
                      <span className="text-secondary">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-on-surface whitespace-nowrap">{km(row.todaysDistanceMeters)}</td>
                  <td className="px-5 py-3 text-on-surface whitespace-nowrap">{row.todaysTaskCount} task{row.todaysTaskCount === 1 ? "" : "s"}</td>
                  <td className="px-5 py-3 text-on-surface whitespace-nowrap">{money(row.todaysExpenses)}</td>
                  <td className="px-5 py-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-3 opacity-80 group-hover:opacity-100">
                      <button onClick={() => onSelect(row)} className="text-primary text-sm font-semibold">
                        View
                      </button>
                      <button onClick={() => onEdit(row)} className="text-secondary text-sm hover:text-on-surface">
                        Edit
                      </button>
                      <button onClick={() => onToggleActive(row)} className="text-secondary text-sm hover:text-on-surface">
                        {row.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
