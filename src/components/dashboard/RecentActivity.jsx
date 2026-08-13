import React from "react";
import { useNavigate } from "react-router-dom";

export default function RecentActivity() {
  const navigate = useNavigate();
  return (
    <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg shadow-[0_4px_6px_-2px_rgba(0,0,0,0.02)]">
      <div className="flex justify-between items-center mb-stack-md border-b border-outline-variant pb-4">
        <h2 className="font-headline-md text-headline-md text-on-surface">
          Recent Activity
        </h2>
        <button
          onClick={() => navigate("/office-boys/task-activity")}
          className="text-primary font-label-md text-label-md uppercase hover:underline"
        >
          View All
        </button>
      </div>

      <div className="relative pl-6 border-l border-outline-variant space-y-stack-lg mt-4">
        {/* Event 1 */}
        <div className="relative">
          <div className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-primary ring-4 ring-surface-container-lowest" />
          <div className="flex flex-col gap-1">
            <span className="font-label-md text-label-md text-secondary">
              10:45 AM
            </span>
            <p className="font-body-md text-body-md text-on-surface">
              <span className="font-medium text-on-surface">Ahmed Ali</span>{" "}
              started a task:{" "}
              <span className="italic">Deliver documents to Floor 3</span>.
            </p>
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#e6f4ea] text-[#137333] font-label-md text-label-md rounded w-max mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#137333]" /> On
              Task
            </span>
          </div>
        </div>

        {/* Event 2 */}
        <div className="relative">
          <div className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-tertiary ring-4 ring-surface-container-lowest" />
          <div className="flex flex-col gap-1">
            <span className="font-label-md text-label-md text-secondary">
              09:30 AM
            </span>
            <p className="font-body-md text-body-md text-on-surface">
              Receipt uploaded by{" "}
              <span className="font-medium text-on-surface">Bilal</span>.
            </p>
            <div className="mt-2 p-3 bg-surface rounded-lg border border-outline-variant flex items-center gap-3 w-max">
              <span className="material-symbols-outlined text-secondary">
                description
              </span>
              <span className="font-mono-sm text-mono-sm text-on-surface">
                REC-2023-08-01.pdf
              </span>
            </div>
          </div>
        </div>

        {/* Event 3 */}
        <div className="relative">
          <div className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-primary ring-4 ring-surface-container-lowest" />
          <div className="flex flex-col gap-1">
            <span className="font-label-md text-label-md text-secondary">
              08:15 AM
            </span>
            <p className="font-body-md text-body-md text-on-surface">
              Petty Cash updated.{" "}
              <span className="text-primary font-medium">- Rs. 1,500</span>
            </p>
            <p className="font-body-md text-body-md text-secondary text-sm">
              Reason: Stationery supplies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
