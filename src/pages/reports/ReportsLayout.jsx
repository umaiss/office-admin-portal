import React from "react";
import { Outlet } from "react-router-dom";
import TopBar from "../../components/layout/TopBar.jsx";

const tabs = [
  { label: "Monthly", to: "/reports", end: true },
  { label: "Yearly", to: "/reports/yearly" },
];

export default function ReportsLayout() {
  return (
    <>
      <TopBar breadcrumb={["Admin", "Reports"]} tabs={tabs} />
      <main className="flex-1 overflow-y-auto p-margin-page bg-background">
        <div className="max-w-container-max mx-auto space-y-stack-lg">
          <Outlet />
        </div>
      </main>
    </>
  );
}
