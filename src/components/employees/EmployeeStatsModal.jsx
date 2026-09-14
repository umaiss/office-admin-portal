import React from "react";
import Modal from "../common/Modal.jsx";
import Avatar from "../ui/Avatar.jsx";

/**
 * Read-only stats panel for a single employee.
 * Maps to GET /api/v1/employees/{id}/stats — "Task counts per status,
 * completed tasks, hours saved, distance, average task duration, and
 * first/last activity."
 *
 * The exact response field names aren't documented in the OpenAPI schema,
 * so this renders defensively: it tries several common key spellings for
 * each known metric, and always shows the raw JSON underneath so nothing
 * is silently dropped if a field name doesn't match what's guessed here.
 * Once you've tested this against the real API, tell me the actual field
 * names and I'll tighten this up to match exactly.
 */

function pick(obj, keys) {
  for (const key of keys) {
    if (obj && obj[key] !== undefined && obj[key] !== null) return obj[key];
  }
  return undefined;
}

function prettify(key) {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/^./, (s) => s.toUpperCase());
}

function formatDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString();
}

export default function EmployeeStatsModal({ open, onClose, loading, stats, employee }) {
  const hoursSaved = pick(stats, ["hoursSaved", "hours_saved", "totalHoursSaved"]);
  const completedTasks = pick(stats, ["completedTasks", "completed_tasks", "completed", "tasksCompleted"]);
  const distance = pick(stats, ["distance", "totalDistance", "distanceKm", "distance_km"]);
  const avgDuration = pick(stats, [
    "avgTaskDuration",
    "averageTaskDuration",
    "avgDurationMinutes",
    "avg_task_duration_minutes",
    "averageTaskDurationMinutes",
  ]);
  const firstActivity = formatDate(pick(stats, ["firstActivity", "firstTaskAt", "first_activity", "firstActivityAt"]));
  const lastActivity = formatDate(pick(stats, ["lastActivity", "lastTaskAt", "last_activity", "lastActivityAt"]));
  const statusCounts = pick(stats, ["statusCounts", "tasksByStatus", "counts", "taskCounts", "status_counts"]);

  const kpis = [
    { label: "Hours Saved", value: hoursSaved },
    { label: "Completed Tasks", value: completedTasks },
    { label: "Distance", value: distance !== undefined ? `${distance} km` : undefined },
    { label: "Avg Task Duration", value: avgDuration !== undefined ? `${avgDuration}m` : undefined },
  ].filter((k) => k.value !== undefined);

  const statusEntries =
    statusCounts && typeof statusCounts === "object" && !Array.isArray(statusCounts)
      ? Object.entries(statusCounts)
      : [];
  const statusTotal = statusEntries.reduce((sum, [, count]) => sum + (Number(count) || 0), 0) || 1;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Employee Stats"
      subtitle={employee ? employee.id : ""}
      width="max-w-lg"
    >
      {loading ? (
        <div className="py-10 text-center text-secondary font-body-md text-body-md">
          Loading stats...
        </div>
      ) : (
        <div className="space-y-6">
          {employee && (
            <div className="flex items-center gap-3">
              <Avatar initials={employee.initials} size="w-12 h-12" />
              <div>
                <p className="font-headline-md text-headline-md text-on-surface text-base">
                  {employee.name}
                </p>
                <p className="font-body-md text-body-md text-secondary text-xs">
                  {employee.department || "No department set"}
                </p>
              </div>
            </div>
          )}

          {kpis.length > 0 && (
            <div className={`grid gap-3 ${kpis.length >= 4 ? "grid-cols-4" : `grid-cols-${kpis.length}`}`}>
              {kpis.map((k) => (
                <div key={k.label} className="bg-surface-container-low rounded-lg p-3 text-center">
                  <p className="font-headline-md text-headline-md text-on-surface truncate">{k.value}</p>
                  <p className="font-label-md text-label-md text-secondary text-[10px] mt-1">{k.label}</p>
                </div>
              ))}
            </div>
          )}

          {statusEntries.length > 0 && (
            <div>
              <p className="font-label-md text-label-md text-secondary text-[10px] mb-2">
                Task Counts by Status
              </p>
              <div className="space-y-2">
                {statusEntries.map(([status, count]) => {
                  const pct = Math.round(((Number(count) || 0) / statusTotal) * 100);
                  return (
                    <div key={status} className="flex items-center gap-3">
                      <span className="font-body-md text-body-md text-on-surface w-28 shrink-0 truncate">
                        {prettify(status)}
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-surface-container-high overflow-hidden">
                        <div className="h-full bg-primary-container" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="font-label-md text-label-md text-secondary w-14 text-right">
                        {count} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(firstActivity || lastActivity) && (
            <div className="grid grid-cols-2 gap-3">
              {firstActivity && (
                <div>
                  <p className="font-label-md text-label-md text-secondary text-[10px] mb-1">First Activity</p>
                  <p className="font-body-md text-body-md text-on-surface">{firstActivity}</p>
                </div>
              )}
              {lastActivity && (
                <div>
                  <p className="font-label-md text-label-md text-secondary text-[10px] mb-1">Last Activity</p>
                  <p className="font-body-md text-body-md text-on-surface">{lastActivity}</p>
                </div>
              )}
            </div>
          )}

          {kpis.length === 0 && statusEntries.length === 0 && !firstActivity && !lastActivity && (
            <p className="font-body-md text-body-md text-secondary">
              Got a response, but none of the expected fields matched — see the raw response below.
            </p>
          )}

          <details className="group">
            <summary className="cursor-pointer font-label-md text-label-md text-secondary hover:text-on-surface transition-colors">
              Raw response
            </summary>
            <pre className="mt-2 p-3 rounded-lg bg-surface-container-low font-mono-sm text-[11px] text-on-surface overflow-x-auto max-h-56 overflow-y-auto">
              {JSON.stringify(stats, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </Modal>
  );
}
