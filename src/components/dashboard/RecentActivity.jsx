import React from "react";
import { useNavigate } from "react-router-dom";
import EmptyState from "../ui/EmptyState.jsx";
import { SkeletonRows } from "../ui/Skeleton.jsx";
import StatusBadge from "../ui/StatusBadge.jsx";

const STATUS_COLOR = { COMPLETED: "green", IN_PROGRESS: "gray", CANCELLED: "gray", PENDING: "amber", NEEDS_REVIEW: "amber", MANUAL: "gray", TASK: "gray" };

/**
 * A compact activity table (icon, event, related entity, status, time)
 * instead of a dotted timeline — reads more like a real operations log and
 * scales better once there are more than a handful of events.
 */
export default function RecentActivity({ events = [], loading = false }) {
  const navigate = useNavigate();
  return (
    <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
      <div className="flex justify-between items-center px-6 py-4 border-b border-outline-variant">
        <h2 className="font-headline-md text-headline-md text-on-surface">Recent Activity</h2>
        <button onClick={() => navigate("/office-boys")} className="text-primary font-label-md text-label-md font-semibold hover:underline underline-offset-2 transition-colors duration-150">View All</button>
      </div>

      {!loading && events.length === 0 ? (
        <EmptyState icon="history" title="No recent activity" description="Activity from office boys, tasks and expenses will appear here." compact />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface border-b border-outline-variant">
                <th className="py-2.5 px-6 font-label-md text-label-md text-secondary">Event</th>
                <th className="py-2.5 px-4 font-label-md text-label-md text-secondary">Related</th>
                <th className="py-2.5 px-4 font-label-md text-label-md text-secondary">Status</th>
                <th className="py-2.5 px-6 font-label-md text-label-md text-secondary text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading ? (
                <SkeletonRows columns={4} rows={5} />
              ) : (
                events.map((event, index) => (
                  <tr key={event.id || index} className="hover:bg-surface-container-low transition-colors duration-150">
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${event.kind === "cash" ? "bg-warning-container text-warning" : "bg-info-container text-info"}`}>
                          <span className="material-symbols-outlined text-[15px]">{event.kind === "cash" ? "payments" : "task_alt"}</span>
                        </span>
                        <span className="font-body-md text-body-md text-on-surface">{event.text}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-secondary whitespace-nowrap">{event.meta || "—"}</td>
                    <td className="py-3 px-4">{event.status && <StatusBadge label={event.status.replace("_", " ")} color={STATUS_COLOR[event.status] || "gray"} />}</td>
                    <td className="py-3 px-6 text-sm text-secondary text-right whitespace-nowrap">{event.time}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
