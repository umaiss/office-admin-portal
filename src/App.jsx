import React from "react";
import { HashRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";

import ProtectedRoute from "./components/layout/ProtectedRoute.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";

import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import PettyCash from "./pages/PettyCash.jsx";
import Settings from "./pages/Settings.jsx";

import OfficeBoysLayout from "./pages/office-boys/OfficeBoysLayout.jsx";
import Management from "./pages/office-boys/Management.jsx";
import TravelAnalytics from "./pages/office-boys/TravelAnalytics.jsx";
import TaskActivity from "./pages/office-boys/TaskActivity.jsx";
import StaffDetail from "./pages/office-boys/StaffDetail.jsx";

import ReportsLayout from "./pages/reports/ReportsLayout.jsx";
import MonthlyExpense from "./pages/reports/MonthlyExpense.jsx";
import YearlyExpense from "./pages/reports/YearlyExpense.jsx";

// HashRouter is used (not BrowserRouter) so the app works when opened as a
// plain static build / preview without needing server-side route rewrites.
export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<Dashboard />} />

                <Route path="/office-boys" element={<OfficeBoysLayout />}>
                  <Route index element={<Management />} />
                  <Route path="travel-analytics" element={<TravelAnalytics />} />
                  <Route path="task-activity" element={<TaskActivity />} />
                </Route>
                <Route path="/office-boys/staff/:staffId" element={<StaffDetail />} />

                <Route path="/petty-cash" element={<PettyCash />} />

                <Route path="/reports" element={<ReportsLayout />}>
                  <Route index element={<MonthlyExpense />} />
                  <Route path="yearly" element={<YearlyExpense />} />
                </Route>

                <Route path="/settings" element={<Settings />} />
              </Route>
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
