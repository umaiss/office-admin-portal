import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import TopBar from "../../components/layout/TopBar.jsx";

const tabs = [
  { label: "Management", to: "/office-boys", end: true },
  { label: "Travel Analytics", to: "/office-boys/travel-analytics" },
  { label: "Task Activity", to: "/office-boys/task-activity" },
];

/**
 * Shared shell for the whole "Office Boys" section. Renders the top bar with
 * breadcrumb + section tabs, then the active tab's page via <Outlet/>.
 * The individual staff detail page (StaffDetail.jsx) reuses the same tab
 * strip pattern independently since it has its own breadcrumb (Office Boys > Name).
 */
export default function OfficeBoysLayout() {
  const navigate = useNavigate();

  return (
    <>
      <TopBar
        breadcrumb={["Admin", "Office Boys"]}
        tabs={tabs}
        actions={
          <>
            <button
              onClick={() => navigate("/office-boys/task-activity")}
              className="hidden md:flex items-center gap-2 bg-primary-container text-on-primary px-4 py-2 rounded-lg font-label-md text-label-md uppercase hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              New
            </button>
          </>
        }
      />
      <main className="flex-1 overflow-y-auto p-margin-page bg-background">
        <div className="max-w-container-max mx-auto space-y-stack-lg">
          <Outlet />
        </div>
      </main>
    </>
  );
}
