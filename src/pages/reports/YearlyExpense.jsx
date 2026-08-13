import React, { useState } from "react";
import { downloadCsv } from "../../utils/exportCsv.js";
import { useToast } from "../../context/ToastContext.jsx";

const donutSegments = [
  { label: "IT & Cloud", amount: "$5.2M", color: "#d32f2f" },
  { label: "Marketing", amount: "$3.1M", color: "#617188" },
  { label: "Facilities", amount: "$2.4M", color: "#49596e" },
  { label: "Travel", amount: "$1.7M", color: "#c8c6c5" },
];

const suppliers = [
  {
    name: "TechCorp Cloud",
    category: "IT Infrastructure",
    amount: "$2.1M",
    change: "+12%",
    changeColor: "text-error",
    icon: "cloud",
  },
  {
    name: "Global Media Group",
    category: "Advertising",
    amount: "$1.4M",
    change: "-3%",
    changeColor: "text-on-surface-variant",
    icon: "campaign",
  },
  {
    name: "Prime Real Estate",
    category: "Office Lease",
    amount: "$1.1M",
    change: "0%",
    changeColor: "text-on-surface-variant",
    icon: "apartment",
  },
  {
    name: "AeroTravel Inc",
    category: "Corporate Flights",
    amount: "$850K",
    change: "+24%",
    changeColor: "text-error",
    icon: "flight",
  },
];

const transactions = [
  {
    id: "TX-99281",
    date: "Nov 12, 2024",
    supplier: "TechCorp Cloud",
    category: "IT Infrastructure",
    status: "Cleared",
    amount: "$125,000.00",
  },
  {
    id: "TX-99275",
    date: "Nov 10, 2024",
    supplier: "Global Media Group",
    category: "Advertising",
    status: "Pending",
    amount: "$85,400.00",
  },
  {
    id: "TX-99260",
    date: "Nov 05, 2024",
    supplier: "Prime Real Estate",
    category: "Office Lease",
    status: "Cleared",
    amount: "$240,000.00",
  },
];

export default function YearlyExpense() {
  const [fiscalYear, setFiscalYear] = useState("FY 2024");
  const [statusFilter, setStatusFilter] = useState("");
  const { showToast } = useToast();

  const visibleTransactions = statusFilter
    ? transactions.filter((t) => t.status === statusFilter)
    : transactions;

  function cycleStatusFilter() {
    const cycle = ["", "Cleared", "Pending"];
    const idx = cycle.indexOf(statusFilter);
    setStatusFilter(cycle[(idx + 1) % cycle.length]);
  }

  function handleExportCategoryData() {
    downloadCsv(
      "category-distribution.csv",
      [
        { key: "label", label: "Category" },
        { key: "amount", label: "Amount" },
      ],
      donutSegments
    );
    showToast("Category distribution exported.");
  }

  function handleExportTransactions() {
    downloadCsv(
      "large-transactions.csv",
      [
        { key: "id", label: "Txn ID" },
        { key: "date", label: "Date" },
        { key: "supplier", label: "Supplier" },
        { key: "category", label: "Category" },
        { key: "status", label: "Status" },
        { key: "amount", label: "Amount" },
      ],
      visibleTransactions
    );
    showToast(`Exported ${visibleTransactions.length} transactions.`);
  }
  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display-lg text-display-lg text-on-surface">
            Yearly Expense Overview
          </h1>
          <p className="font-body-md text-body-md text-secondary mt-1">
            Comprehensive breakdown of organizational spending
          </p>
        </div>
        <select
          value={fiscalYear}
          onChange={(e) => {
            setFiscalYear(e.target.value);
            showToast(`Now showing ${e.target.value} data.`);
          }}
          className="appearance-none bg-surface-container-lowest border border-outline-variant rounded-lg pl-4 pr-8 py-2 font-label-md text-label-md text-on-surface cursor-pointer shadow-sm"
        >
          <option>FY 2024</option>
          <option>FY 2023</option>
          <option>FY 2022</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Left column */}
        <div className="lg:col-span-8 flex flex-col gap-gutter">
          {/* KPI row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter">
            <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-md">
              <div className="font-label-md text-label-md text-secondary uppercase mb-2">
                Total YTD Spend
              </div>
              <div className="font-headline-md text-headline-md text-on-surface mb-4">
                $12.4M
              </div>
              <svg
                className="w-full h-12"
                preserveAspectRatio="none"
                viewBox="0 0 100 48"
              >
                <path
                  d="M0 40 L10 35 L20 42 L30 25 L40 30 L50 15 L60 20 L70 5 L80 10 L90 2 L100 8"
                  fill="none"
                  stroke="#d32f2f"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
            <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-md">
              <div className="font-label-md text-label-md text-secondary uppercase mb-2">
                YoY Variance
              </div>
              <div className="font-headline-md text-headline-md text-error flex items-center gap-1 mb-4">
                <span className="material-symbols-outlined text-sm">
                  trending_up
                </span>{" "}
                +8.2%
              </div>
              <div className="font-mono-sm text-mono-sm text-secondary">
                vs FY 2023 ($11.4M)
              </div>
            </div>
            <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-md">
              <div className="font-label-md text-label-md text-secondary uppercase mb-2">
                Avg Monthly Run Rate
              </div>
              <div className="font-headline-md text-headline-md text-on-surface mb-4">
                $1.03M
              </div>
              <div className="h-12 w-full flex items-end gap-1">
                <div className="flex-1 bg-surface-container-high h-[40%] rounded-t-sm" />
                <div className="flex-1 bg-surface-container-high h-[60%] rounded-t-sm" />
                <div className="flex-1 bg-surface-container-high h-[30%] rounded-t-sm" />
                <div className="flex-1 bg-surface-container-high h-[80%] rounded-t-sm" />
                <div className="flex-1 bg-surface-container-high h-[80%] rounded-t-sm" />
                <div className="flex-1 bg-primary-container h-[90%] rounded-t-sm" />
              </div>
            </div>
          </div>

          {/* Line chart */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-lg flex-1 min-h-[400px]">
            <div className="flex justify-between items-center mb-stack-lg">
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Monthly Spending Trend
              </h2>
              <button
                onClick={handleExportCategoryData}
                className="text-secondary hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">more_horiz</span>
              </button>
            </div>
            <div className="relative w-full h-[260px] border-l border-b border-surface-container-high pl-2">
              <div className="absolute -left-10 top-0 bottom-0 flex flex-col justify-between font-mono-sm text-mono-sm text-secondary text-right py-1 w-8">
                <span>2.0M</span>
                <span>1.5M</span>
                <span>1.0M</span>
                <span>0.5M</span>
                <span>0</span>
              </div>
              <svg
                className="absolute inset-0 w-full h-full overflow-visible"
                preserveAspectRatio="none"
                viewBox="0 0 1200 300"
              >
                <path
                  d="M0,250 C100,220 200,280 300,200 C400,120 500,180 600,150 C700,120 800,90 900,140 C1000,190 1100,80 1200,100"
                  fill="none"
                  stroke="#c8c6c5"
                  strokeDasharray="4 4"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d="M0,280 C100,260 200,210 300,240 C400,190 500,140 600,120 C700,100 800,160 900,110 C1000,60 1100,90 1200,40"
                  fill="none"
                  stroke="#d32f2f"
                  strokeWidth="3"
                  vectorEffect="non-scaling-stroke"
                />
                <circle cx="1195" cy="40" fill="#ffffff" r="5" stroke="#d32f2f" strokeWidth="2" />
              </svg>
              <div className="absolute -bottom-7 left-0 w-full flex justify-between font-mono-sm text-mono-sm text-secondary">
                {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
            </div>
            <div className="flex justify-center gap-6 mt-12 font-label-md text-label-md">
              <div className="flex items-center gap-2 text-on-surface">
                <div className="w-3 h-3 bg-[#d32f2f] rounded-sm" /> FY 2024
              </div>
              <div className="flex items-center gap-2 text-secondary">
                <div className="w-3 h-3 border-2 border-dashed border-[#c8c6c5] rounded-sm" />{" "}
                FY 2023
              </div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-4 flex flex-col gap-gutter">
          {/* Donut */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-lg">
            <h2 className="font-headline-md text-headline-md text-on-surface mb-stack-md">
              Category Distribution
            </h2>
            <div className="relative w-48 h-48 mx-auto my-4">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" fill="none" r="40" stroke="#f2f4f6" strokeWidth="15" />
                <circle cx="50" cy="50" fill="none" r="40" stroke="#d32f2f" strokeDasharray="100 150" strokeDashoffset="0" strokeWidth="15" />
                <circle cx="50" cy="50" fill="none" r="40" stroke="#617188" strokeDasharray="60 190" strokeDashoffset="-100" strokeWidth="15" />
                <circle cx="50" cy="50" fill="none" r="40" stroke="#49596e" strokeDasharray="40 210" strokeDashoffset="-160" strokeWidth="15" />
                <circle cx="50" cy="50" fill="none" r="40" stroke="#c8c6c5" strokeDasharray="25 226" strokeDashoffset="-200" strokeWidth="15" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-headline-md text-headline-md text-on-surface">
                  42%
                </span>
                <span className="font-label-md text-label-md text-secondary">
                  IT &amp; Cloud
                </span>
              </div>
            </div>
            <ul className="flex flex-col gap-2 mt-stack-md font-label-md text-label-md">
              {donutSegments.map((seg) => (
                <li
                  key={seg.label}
                  className="flex justify-between items-center"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: seg.color }}
                    />
                    {seg.label}
                  </div>
                  <span className="text-secondary">{seg.amount}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Top Suppliers */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-lg flex-1">
            <div className="flex justify-between items-center mb-stack-md">
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Top Suppliers
              </h2>
              <button
                onClick={() =>
                  showToast(`Showing all ${suppliers.length} suppliers for ${fiscalYear}.`)
                }
                className="font-label-md text-label-md text-primary hover:underline"
              >
                View All
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {suppliers.map((s) => (
                <div
                  key={s.name}
                  className="flex items-center justify-between p-2 rounded hover:bg-surface-container-low transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded border border-outline-variant bg-surface-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-secondary">
                        {s.icon}
                      </span>
                    </div>
                    <div>
                      <div className="font-label-md text-label-md text-on-surface">
                        {s.name}
                      </div>
                      <div className="font-mono-sm text-mono-sm text-secondary">
                        {s.category}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-label-md text-label-md text-on-surface">
                      {s.amount}
                    </div>
                    <div className={`font-mono-sm text-mono-sm ${s.changeColor}`}>
                      {s.change}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Large Transactions */}
      <div className="bg-surface-container-lowest rounded-lg border border-outline-variant overflow-hidden">
        <div className="p-stack-md border-b border-outline-variant flex justify-between items-center">
          <h2 className="font-headline-md text-headline-md text-on-surface">
            Recent Large Transactions
            {statusFilter && (
              <span className="ml-2 text-xs font-normal text-primary">
                ({statusFilter} only)
              </span>
            )}
          </h2>
          <div className="flex items-center gap-3">
            <button
              onClick={cycleStatusFilter}
              className="flex items-center gap-1 font-label-md text-label-md text-secondary hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-sm">
                filter_list
              </span>{" "}
              {statusFilter || "Filter"}
            </button>
            <button
              onClick={handleExportTransactions}
              className="flex items-center gap-1 font-label-md text-label-md text-secondary hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-sm">
                download
              </span>{" "}
              Export
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-bright border-b border-outline-variant font-label-md text-label-md text-secondary uppercase">
                <th className="p-4 font-medium">Txn ID</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Supplier</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="font-body-md text-body-md">
              {visibleTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-secondary">
                    No {statusFilter.toLowerCase()} transactions.
                  </td>
                </tr>
              )}
              {visibleTransactions.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-surface-container last:border-0 hover:bg-surface-container-low transition-colors"
                >
                  <td className="p-4 font-mono-sm text-mono-sm text-tertiary">
                    {t.id}
                  </td>
                  <td className="p-4 text-on-surface">{t.date}</td>
                  <td className="p-4 font-medium text-on-surface">
                    {t.supplier}
                  </td>
                  <td className="p-4 text-secondary">{t.category}</td>
                  <td className="p-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-sm font-label-md text-[10px] ${
                        t.status === "Cleared"
                          ? "bg-[#e6f4ea] text-[#137333]"
                          : "bg-[#fce8e6] text-[#c5221f]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          t.status === "Cleared"
                            ? "bg-[#137333]"
                            : "bg-[#c5221f]"
                        }`}
                      />{" "}
                      {t.status}
                    </span>
                  </td>
                  <td className="p-4 text-right font-medium text-on-surface">
                    {t.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
