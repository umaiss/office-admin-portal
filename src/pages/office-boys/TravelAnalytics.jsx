import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Avatar from "../../components/ui/Avatar.jsx";
import { downloadCsv } from "../../utils/exportCsv.js";
import { useToast } from "../../context/ToastContext.jsx";

const AHMED =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBcF_nGK4hzQbChB0fYlUhtq8K_UjagcJwXRm9cNSyIgDi_ctUpkO2bBzbPBtynBj2g_vznLbWk05Z3kGM0lUvskYzf63tbQy6bb1wTQXaKqRdgkFTBSjSO3LlOD83ABvE-WPVrLsO8zSJYD91nKIGUUaAzw8heLXiNWLJSCVDMbM6bl02qrsAfoQhT50scgdkQeKU4bHfht_q5-nk7NQSzXUfi5OiWA4punuR_oFMQ34QdsUHAKJdk";
const BILAL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuD-0YsndopHpaL2qBGS_b2rzIU1UXR0HMTHjkvy6zMBS5FV1EwTUoyNZaRva9M0t54pr1EYbGyr4iSFgppHKMAej9k3m1_TXtRSm3Kl5rJCwX8lmFityXGkWujLsEiGZymTz8SLIf4LfgcjLfSC8LC3DcRxwCYjS2ObuOdFEJBUPjpo-l5-rD6-UbLLbsYaBsVFgjI_WRYdMzRi5nNV4TPFPmSy76j97SJKSME3ZiHUg7S3c6UWFepu";

const owedPerStaff = [
  { name: "Ahmed Ali", photo: AHMED, amount: "Rs. 1,200", pct: 70 },
  { name: "Bilal Khan", photo: BILAL, amount: "Rs. 450", pct: 30 },
  { name: "Faizan Zaidi", initials: "FZ", amount: "Rs. 2,600", pct: 90 },
];

const journeys = [
  {
    name: "Ahmed Ali",
    photo: AHMED,
    date: "Oct 12, 2023",
    mode: "Motorbike",
    modeIcon: "two_wheeler",
    distance: "42.5",
    owed: "Rs. 850",
    status: "Pending",
    statusColor: "text-primary bg-red-50 border-primary-fixed-dim",
    dot: "bg-primary",
  },
  {
    name: "Faizan Zaidi",
    initials: "FZ",
    date: "Oct 12, 2023",
    mode: "Car",
    modeIcon: "directions_car",
    distance: "15.0",
    owed: "Rs. 450",
    status: "Reimbursed",
    statusColor: "text-green-700 bg-green-50 border-green-200",
    dot: "bg-green-600",
  },
  {
    name: "Bilal Khan",
    photo: BILAL,
    date: "Oct 11, 2023",
    mode: "Motorbike",
    modeIcon: "two_wheeler",
    distance: "22.0",
    owed: "Rs. 440",
    status: "Pending",
    statusColor: "text-primary bg-red-50 border-primary-fixed-dim",
    dot: "bg-primary",
  },
  {
    name: "Ahmed Ali",
    photo: AHMED,
    date: "Oct 10, 2023",
    mode: "Motorbike",
    modeIcon: "two_wheeler",
    distance: "31.2",
    owed: "Rs. 624",
    status: "Reimbursed",
    statusColor: "text-green-700 bg-green-50 border-green-200",
    dot: "bg-green-600",
  },
  {
    name: "Faizan Zaidi",
    initials: "FZ",
    date: "Oct 09, 2023",
    mode: "Car",
    modeIcon: "directions_car",
    distance: "9.4",
    owed: "Rs. 282",
    status: "Pending",
    statusColor: "text-primary bg-red-50 border-primary-fixed-dim",
    dot: "bg-primary",
  },
  {
    name: "Bilal Khan",
    photo: BILAL,
    date: "Oct 08, 2023",
    mode: "Motorbike",
    modeIcon: "two_wheeler",
    distance: "18.6",
    owed: "Rs. 372",
    status: "Reimbursed",
    statusColor: "text-green-700 bg-green-50 border-green-200",
    dot: "bg-green-600",
  },
];

const ROWS_PER_PAGE = 3;

export default function TravelAnalytics() {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const totalPages = Math.ceil(journeys.length / ROWS_PER_PAGE);
  const pageRows = journeys.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  );

  function handleExport() {
    downloadCsv(
      "travel-reimbursement-ledger.csv",
      [
        { key: "name", label: "Staff Name" },
        { key: "date", label: "Date" },
        { key: "mode", label: "Mode" },
        { key: "distance", label: "Distance (km)" },
        { key: "owed", label: "Total Owed" },
        { key: "status", label: "Status" },
      ],
      journeys
    );
    showToast("Travel reimbursement report exported.");
  }

  function handleProcessPayments() {
    showToast("All pending reimbursements have been queued for payment.");
  }

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="font-display-lg text-display-lg text-on-surface mb-2">
            Travel &amp; Reimbursement
          </h1>
          <p className="font-body-lg text-body-lg text-secondary">
            Analytics and ledger for staff travel expenses.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-surface-container-lowest border border-outline-variant text-on-surface rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-colors shadow-sm"
          >
            Export Report
          </button>
          <button
            onClick={handleProcessPayments}
            className="px-4 py-2 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md hover:bg-primary transition-colors shadow-sm"
          >
            Process Payments
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm hover:shadow-md transition-shadow duration-300 relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-label-md text-label-md text-secondary uppercase tracking-wider">
                Total Distance (Month)
              </h3>
              <div className="font-headline-md text-headline-md text-on-surface mt-1">
                1,240 km
              </div>
            </div>
            <div className="p-2 bg-primary-fixed rounded-lg text-on-primary-fixed-variant">
              <span className="material-symbols-outlined">route</span>
            </div>
          </div>
          <div className="flex items-end w-full space-x-1 h-12 opacity-70 group-hover:opacity-100 transition-opacity">
            <div className="w-1/6 bg-secondary-fixed h-[30%] rounded-t-sm" />
            <div className="w-1/6 bg-secondary-fixed h-[50%] rounded-t-sm" />
            <div className="w-1/6 bg-secondary-fixed h-[40%] rounded-t-sm" />
            <div className="w-1/6 bg-primary-container h-[70%] rounded-t-sm" />
            <div className="w-1/6 bg-primary-container h-[90%] rounded-t-sm" />
            <div className="w-1/6 bg-primary-container h-full rounded-t-sm" />
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-label-md text-label-md text-secondary uppercase tracking-wider">
                Total Reimbursed
              </h3>
              <div className="font-headline-md text-headline-md text-on-surface mt-1">
                Rs. 18,600
              </div>
            </div>
            <div className="p-2 bg-surface-container-high rounded-lg text-tertiary">
              <span className="material-symbols-outlined">check_circle</span>
            </div>
          </div>
          <div className="flex items-center text-sm mt-6">
            <span className="material-symbols-outlined text-green-600 text-sm mr-1">
              trending_up
            </span>
            <span className="text-green-600 font-medium">+12%</span>
            <span className="text-secondary ml-2">vs last month</span>
          </div>
        </div>

        <div className="bg-primary-fixed rounded-xl border border-primary-fixed-dim p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-label-md text-label-md text-on-primary-fixed-variant uppercase tracking-wider">
                Pending Reimbursement
              </h3>
              <div className="font-headline-md text-headline-md text-on-primary-fixed-variant mt-1 font-bold">
                Rs. 4,250
              </div>
            </div>
            <div className="p-2 bg-primary-container rounded-lg text-on-primary">
              <span className="material-symbols-outlined">
                account_balance_wallet
              </span>
            </div>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <span className="font-label-md text-label-md text-on-primary-fixed-variant opacity-80">
              Total Admin Liability
            </span>
            <button
              onClick={() => showToast("View Breakdown coming soon for this liability total.")}
              className="text-xs font-semibold text-primary-container hover:underline flex items-center"
            >
              View Breakdown{" "}
              <span className="material-symbols-outlined text-[14px] ml-1">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Money Owed + Journeys */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        <div className="lg:col-span-4 bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col">
          <h2 className="font-headline-md text-headline-md font-semibold text-on-surface mb-6">
            Money Owed per Staff
          </h2>
          <div className="space-y-5 flex-1">
            {owedPerStaff.map((s) => (
              <div key={s.name}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center">
                    <Avatar
                      src={s.photo}
                      initials={s.initials}
                      alt={s.name}
                      size="w-8 h-8 mr-3"
                    />
                    <span className="font-body-md text-body-md font-medium text-on-surface">
                      {s.name}
                    </span>
                  </div>
                  <span className="font-label-md text-label-md font-semibold text-primary">
                    {s.amount}
                  </span>
                </div>
                <div className="w-full bg-surface-container-high rounded-full h-2">
                  <div
                    className="bg-primary-container h-2 rounded-full"
                    style={{ width: `${s.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-2 border border-outline-variant text-on-surface rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-colors" onClick={() => navigate("/office-boys")}>
            View Full Team
          </button>
        </div>

        <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-outline-variant flex justify-between items-center">
            <h2 className="font-headline-md text-headline-md font-semibold text-on-surface">
              Recent Journeys Ledger
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => showToast("Showing pending reimbursements only.")}
                className="p-2 border border-outline-variant rounded-md hover:bg-surface-container-low text-secondary transition-colors"
              >
                <span className="material-symbols-outlined text-sm">
                  filter_list
                </span>
              </button>
              <button
                onClick={handleExport}
                className="p-2 border border-outline-variant rounded-md hover:bg-surface-container-low text-secondary transition-colors"
              >
                <span className="material-symbols-outlined text-sm">
                  more_vert
                </span>
              </button>
            </div>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface border-b border-outline-variant">
                  <th className="py-3 px-6 font-label-md text-label-md uppercase text-secondary font-semibold">
                    Staff Name
                  </th>
                  <th className="py-3 px-6 font-label-md text-label-md uppercase text-secondary font-semibold">
                    Date
                  </th>
                  <th className="py-3 px-6 font-label-md text-label-md uppercase text-secondary font-semibold">
                    Mode
                  </th>
                  <th className="py-3 px-6 font-label-md text-label-md uppercase text-secondary font-semibold text-right">
                    Distance (km)
                  </th>
                  <th className="py-3 px-6 font-label-md text-label-md uppercase text-secondary font-semibold text-right">
                    Total Owed
                  </th>
                  <th className="py-3 px-6 font-label-md text-label-md uppercase text-secondary font-semibold text-center">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((j, i) => (
                  <tr
                    key={i}
                    className="border-b border-outline-variant last:border-0 hover:bg-surface-container-low transition-colors group"
                  >
                    <td className="py-4 px-6 flex items-center">
                      <Avatar
                        src={j.photo}
                        initials={j.initials}
                        alt={j.name}
                        size="w-8 h-8 mr-3"
                      />
                      <span className="font-body-md text-body-md font-medium text-on-surface">
                        {j.name}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-mono-sm text-mono-sm text-secondary">
                      {j.date}
                    </td>
                    <td className="py-4 px-6">
                      <span className="flex items-center text-secondary text-sm">
                        <span className="material-symbols-outlined text-sm mr-1">
                          {j.modeIcon}
                        </span>{" "}
                        {j.mode}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono-sm text-mono-sm text-on-surface">
                      {j.distance}
                    </td>
                    <td className="py-4 px-6 text-right font-mono-sm text-mono-sm font-medium text-on-surface">
                      {j.owed}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${j.statusColor}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${j.dot}`}
                        />{" "}
                        {j.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-outline-variant bg-surface-container-lowest flex justify-between items-center text-sm text-secondary">
            <span>
              Showing {(page - 1) * ROWS_PER_PAGE + 1}-
              {Math.min(page * ROWS_PER_PAGE, journeys.length)} of{" "}
              {journeys.length} records
            </span>
            <div className="flex space-x-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 border border-outline-variant rounded-md hover:bg-surface-container-low transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 border rounded-md transition-colors ${
                    p === page
                      ? "border-outline-variant bg-surface-container-low font-medium"
                      : "border-outline-variant hover:bg-surface-container-low"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 border border-outline-variant rounded-md hover:bg-surface-container-low transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
