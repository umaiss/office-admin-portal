import React from "react";
import { Outlet } from "react-router-dom";
import TopBar from "../../components/layout/TopBar.jsx";

const tabs = [
  { label: "Hours Saved", to: "/employees", end: true },
  { label: "Management", to: "/employees/management" },
];

/**
 * Shared shell for the Employees section: top bar with breadcrumb + tab
 * strip (Hours Saved / Management), then the active tab via <Outlet/>.
 * Hours Saved is the default/index tab so it's the first thing admins see.
 * Mirrors the OfficeBoysLayout / ReportsLayout pattern used elsewhere.
 */
export default function EmployeesLayout() {
  return (
    <>
      <TopBar breadcrumb={["Admin", "Employees"]} tabs={tabs} />
      <main className="flex-1 overflow-y-auto p-margin-page bg-background">
        <div className="max-w-container-max mx-auto space-y-stack-lg">
          <Outlet />
        </div>
      </main>
    </>
  );
}
