import React from "react";
import { useNavigate } from "react-router-dom";

export default function RecentActivity({ events = [], loading = false }) {
  const navigate = useNavigate();
  return (
    <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg shadow-[0_4px_6px_-2px_rgba(0,0,0,0.02)]">
      <div className="flex justify-between items-center mb-stack-md border-b border-outline-variant pb-4">
        <h2 className="font-headline-md text-headline-md text-on-surface">Recent Activity</h2>
        <button onClick={() => navigate("/office-boys/task-activity")} className="text-primary font-label-md text-label-md hover:underline">View All</button>
      </div>
      <div className="relative pl-6 border-l border-outline-variant space-y-stack-lg mt-4">
        {loading && <div className="py-8 text-secondary font-body-md text-body-md">Loading live activity…</div>}
        {!loading && events.length === 0 && <div className="py-8 text-secondary font-body-md text-body-md">No recent backend activity.</div>}
        {!loading && events.map((event, index) => (
          <div className="relative" key={event.id || index}>
            <div className={`absolute -left-[31px] top-1 w-3 h-3 rounded-full ${event.color || "bg-primary"} ring-4 ring-surface-container-lowest`} />
            <div className="flex flex-col gap-1">
              <span className="font-label-md text-label-md text-secondary">{event.time}</span>
              <p className="font-body-md text-body-md text-on-surface">{event.text}</p>
              {event.meta && <p className="font-body-md text-body-md text-secondary text-sm">{event.meta}</p>}
              {event.status && <span className="inline-flex items-center gap-1 px-2 py-1 bg-surface-container-low text-secondary font-label-md text-label-md rounded w-max mt-1">{event.status}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
