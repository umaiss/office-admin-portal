import React, { useMemo, useRef, useState } from "react";
import { downloadCsv } from "../../utils/exportCsv.js";
import { useToast } from "../../context/ToastContext.jsx";

const categoryBreakdown = [
  { label: "Software", amount: "$45,200", dot: "bg-primary" },
  { label: "Travel", amount: "$32,150", dot: "bg-tertiary" },
  { label: "Hardware", amount: "$18,400", dot: "bg-secondary" },
  { label: "Marketing", amount: "$15,800", dot: "bg-outline" },
  { label: "Office", amount: "$13,042", dot: "bg-surface-dim" },
];

const bars = [30, 45, 85, 20, 60, 35, 50];

const expenseHistory = [
  {
    id: "#TXN-94021",
    date: "Oct 24, 2023",
    staff: "Sarah Jenkins",
    category: "Software",
    supplier: "Adobe Creative Cloud",
    status: "Approved",
    statusColor: "bg-on-primary-container text-primary border-primary",
    amount: "$52.99",
  },
  {
    id: "#TXN-94018",
    date: "Oct 23, 2023",
    staff: "Michael Chen",
    category: "Travel",
    supplier: "Uber Technologies",
    status: "Pending",
    statusColor:
      "bg-surface-container text-secondary border-outline-variant",
    amount: "$24.50",
  },
  {
    id: "#TXN-93992",
    date: "Oct 22, 2023",
    staff: "Elena Rodriguez",
    category: "Office",
    supplier: "Staples Inc.",
    status: "Approved",
    statusColor: "bg-on-primary-container text-primary border-primary",
    amount: "$142.10",
  },
  {
    id: "#TXN-93985",
    date: "Oct 21, 2023",
    staff: "David Smith",
    category: "Hardware",
    supplier: "Apple Store",
    status: "Rejected",
    statusColor: "bg-error-container text-error border-error",
    amount: "$1,299.00",
  },
];

export default function MonthlyExpense() {
  const [month, setMonth] = useState("October 2023");
  const [category, setCategory] = useState("");
  const expenseSectionRef = useRef(null);
  const { showToast } = useToast();

  const filteredHistory = useMemo(() => {
    if (!category) return expenseHistory;
    return expenseHistory.filter((e) => e.category === category);
  }, [category]);

  function handleExportCsv() {
    downloadCsv(
      "monthly-expense-history.csv",
      [
        { key: "id", label: "Transaction ID" },
        { key: "date", label: "Date" },
        { key: "staff", label: "Staff Name" },
        { key: "category", label: "Category" },
        { key: "supplier", label: "Supplier" },
        { key: "status", label: "Status" },
        { key: "amount", label: "Amount" },
      ],
      filteredHistory
    );
    showToast(`Exported ${filteredHistory.length} transactions for ${month}.`);
  }

  function scrollToHistory() {
    expenseSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="font-display-lg text-display-lg text-on-surface">
            Monthly Expense Overview
          </h2>
          <p className="font-body-lg text-body-lg text-secondary mt-2">
            {month}
            {category && (
              <span className="text-primary"> • Filtered: {category}</span>
            )}
          </p>
        </div>
        <div className="flex gap-3">
          <select
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              showToast(`Now showing data for ${e.target.value}.`);
            }}
            className="h-10 px-4 rounded border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface cursor-pointer"
          >
            <option>October 2023</option>
            <option>September 2023</option>
            <option>August 2023</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 px-4 rounded border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface cursor-pointer"
          >
            <option value="">All Categories</option>
            <option value="Software">Software</option>
            <option value="Travel">Travel</option>
            <option value="Hardware">Hardware</option>
            <option value="Office">Office</option>
          </select>
          <button
            onClick={handleExportCsv}
            className="h-10 px-4 rounded bg-primary-container text-on-primary font-label-md text-label-md uppercase hover:bg-primary transition-colors shadow-sm"
          >
            Export
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-stack-md hover:-translate-y-0.5 transition-transform">
          <p className="font-label-md text-label-md text-secondary uppercase mb-1">
            Total Monthly Spend
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="font-headline-md text-headline-md text-on-surface">
              $124,592.00
            </h3>
            <span className="font-label-md text-label-md text-error flex items-center">
              <span className="material-symbols-outlined text-[14px]">
                arrow_upward
              </span>{" "}
              12%
            </span>
          </div>
          <div className="h-12 w-full mt-4 flex items-end gap-1">
            <div className="w-full bg-error-container rounded-t h-[30%]" />
            <div className="w-full bg-error-container rounded-t h-[40%]" />
            <div className="w-full bg-error-container rounded-t h-[20%]" />
            <div className="w-full bg-error-container rounded-t h-[60%]" />
            <div className="w-full bg-error-container rounded-t h-[45%]" />
            <div className="w-full bg-error-container rounded-t h-[80%]" />
            <div className="w-full bg-primary rounded-t h-full" />
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-stack-md hover:-translate-y-0.5 transition-transform">
          <p className="font-label-md text-label-md text-secondary uppercase mb-1">
            Top Category
          </p>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Software Licenses
          </h3>
          <p className="font-body-md text-body-md text-secondary mt-1">
            $45,200 (36% of total)
          </p>
          <div className="mt-4 flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center">
              <span className="material-symbols-outlined text-secondary">
                computer
              </span>
            </div>
            <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center">
              <span className="material-symbols-outlined text-secondary">
                cloud
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-stack-md hover:-translate-y-0.5 transition-transform">
          <p className="font-label-md text-label-md text-secondary uppercase mb-1">
            Most Frequent Supplier
          </p>
          <h3 className="font-headline-md text-headline-md text-on-surface">
            AWS Cloud Services
          </h3>
          <p className="font-body-md text-body-md text-secondary mt-1">
            142 Transactions
          </p>
          <div className="mt-4">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-surface-container-low text-on-surface-variant font-label-md text-label-md border border-outline-variant">
              <span className="w-2 h-2 rounded-full bg-primary-container" />{" "}
              Status: Active
            </span>
          </div>
        </div>
      </div>

      {/* Chart + Category Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter">
        <div className="xl:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-lg p-stack-md flex flex-col">
          <h3 className="font-headline-md text-headline-md text-on-surface mb-stack-md">
            Daily Spend Analysis
          </h3>
          <div className="flex-1 min-h-[280px] flex items-end gap-3 pl-10 pb-8 border-l border-b border-outline-variant relative">
            <div className="absolute left-0 top-0 bottom-8 -translate-x-full pr-2 flex flex-col justify-between text-right font-mono-sm text-mono-sm text-secondary">
              <span>$10k</span>
              <span>$8k</span>
              <span>$6k</span>
              <span>$4k</span>
              <span>$2k</span>
              <span>$0</span>
            </div>
            {bars.map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t relative group transition-colors ${
                  i === 2
                    ? "bg-primary shadow-[0_0_10px_rgba(211,47,47,0.3)]"
                    : "bg-surface-container hover:bg-surface-variant"
                }`}
                style={{ height: `${h}%` }}
              />
            ))}
            <div className="absolute bottom-0 left-10 right-0 flex justify-between font-mono-sm text-mono-sm text-secondary translate-y-6">
              <span>01</span>
              <span>05</span>
              <span>10</span>
              <span>15</span>
              <span>20</span>
              <span>25</span>
              <span>31</span>
            </div>
          </div>
        </div>

        <div className="xl:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden flex flex-col">
          <div className="p-stack-md border-b border-outline-variant bg-surface-bright">
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Category Breakdown
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left">
              <thead className="bg-surface font-label-md text-label-md text-secondary uppercase sticky top-0">
                <tr>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-body-md text-body-md text-on-surface">
                {categoryBreakdown.map((c) => (
                  <tr
                    key={c.label}
                    className="hover:bg-surface-container-low transition-colors"
                  >
                    <td className="py-3 px-4 flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${c.dot}`} />
                      {c.label}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-sm text-mono-sm">
                      {c.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 border-t border-outline-variant bg-surface-bright text-center">
            <button
              onClick={scrollToHistory}
              className="text-primary font-label-md text-label-md hover:underline"
            >
              View Full Report
            </button>
          </div>
        </div>
      </div>

      {/* Expense History */}
      <section
        ref={expenseSectionRef}
        className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden shadow-sm scroll-mt-4"
      >
        <div className="p-stack-md border-b border-outline-variant bg-surface-bright flex justify-between items-center">
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Expense History
          </h3>
          <button
            onClick={handleExportCsv}
            className="text-primary font-label-md text-label-md hover:underline flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[18px]">
              download
            </span>{" "}
            Download CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface font-label-md text-label-md text-secondary uppercase">
              <tr>
                <th className="py-3 px-4 font-medium">Transaction ID</th>
                <th className="py-3 px-4 font-medium">Date</th>
                <th className="py-3 px-4 font-medium">Staff Name</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Supplier</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-body-md text-body-md text-on-surface">
              {filteredHistory.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-secondary">
                    No transactions in this category.
                  </td>
                </tr>
              )}
              {filteredHistory.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-surface-container-low transition-colors"
                >
                  <td className="py-4 px-4 font-mono-sm text-secondary">
                    {row.id}
                  </td>
                  <td className="py-4 px-4">{row.date}</td>
                  <td className="py-4 px-4 font-medium">{row.staff}</td>
                  <td className="py-4 px-4">{row.category}</td>
                  <td className="py-4 px-4">{row.supplier}</td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[12px] font-medium border ${row.statusColor}`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right font-semibold">
                    {row.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-3 border-t border-outline-variant bg-surface-bright flex justify-between items-center">
          <p className="text-label-md text-secondary">
            Showing {filteredHistory.length} of {expenseHistory.length} transactions
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => showToast("You're on the first page.")}
              className="p-1 rounded border border-outline-variant hover:bg-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined">
                chevron_left
              </span>
            </button>
            <button
              onClick={() => showToast("No more transactions to show.")}
              className="p-1 rounded border border-outline-variant hover:bg-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined">
                chevron_right
              </span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
