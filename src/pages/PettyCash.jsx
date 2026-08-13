import React, { useMemo, useState } from "react";
import TopBar from "../components/layout/TopBar.jsx";
import NewLedgerEntryDrawer from "../components/petty-cash/NewLedgerEntryDrawer.jsx";
import Modal from "../components/common/Modal.jsx";
import Dropdown from "../components/common/Dropdown.jsx";
import { downloadCsv } from "../utils/exportCsv.js";
import { useToast } from "../context/ToastContext.jsx";

const topTabs = [
  { label: "Dashboard", to: "/" },
  { label: "Staff", to: "/office-boys" },
  { label: "Finance", to: "/petty-cash" },
];

const CATEGORY_ICONS = {
  Fuel: "local_gas_station",
  Supplies: "inventory_2",
  Courier: "local_shipping",
  Food: "restaurant",
  Other: "receipt_long",
};

const initialRows = [
  {
    id: 1,
    date: "24",
    month: "Oct",
    year: "2023",
    person: "Ahmed K.",
    role: "Office Boy",
    initials: "OB",
    category: "Fuel",
    supplier: "Shell Petrol Station",
    description: "Refueling corporate van (Plate: DXB 4591).",
    note: "Mileage: 45,210 km",
    amount: "$85.00",
    receipt: true,
  },
  {
    id: 2,
    date: "24",
    month: "Oct",
    year: "2023",
    person: "Sarah J.",
    role: "Admin",
    initials: "AD",
    category: "Supplies",
    supplier: "Office Depot",
    description: "Printer ink cartridges and A4 paper restock.",
    amount: "$120.50",
    receipt: true,
  },
  {
    id: 3,
    date: "23",
    month: "Oct",
    year: "2023",
    person: "Raj M.",
    role: "Office Boy",
    initials: "OB",
    category: "Courier",
    supplier: "Aramex Courier",
    description: "Urgent document delivery to Downtown office.",
    tag: "Owed",
    amount: "$25.00",
    receipt: false,
    pending: true,
  },
  {
    id: 4,
    date: "22",
    month: "Oct",
    year: "2023",
    person: "Bilal K.",
    role: "Office Boy",
    initials: "OB",
    category: "Fuel",
    supplier: "PSO Station",
    description: "Bike fuel refill for courier run.",
    amount: "$14.20",
    receipt: true,
  },
  {
    id: 5,
    date: "21",
    month: "Oct",
    year: "2023",
    person: "Sarah J.",
    role: "Admin",
    initials: "AD",
    category: "Food",
    supplier: "Metro Cash & Carry",
    description: "Pantry restock — tea, milk, sugar.",
    amount: "$32.75",
    receipt: true,
  },
  {
    id: 6,
    date: "20",
    month: "Oct",
    year: "2023",
    person: "Raj M.",
    role: "Office Boy",
    initials: "OB",
    category: "Courier",
    supplier: "TCS Express",
    description: "Contract documents sent to client office.",
    amount: "$18.00",
    receipt: false,
    pending: true,
  },
];

const ROWS_PER_PAGE = 3;

export default function PettyCash() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [rows, setRows] = useState(initialRows);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [previewRow, setPreviewRow] = useState(null);
  const { showToast } = useToast();

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matchesSearch =
        !search ||
        row.person.toLowerCase().includes(search.toLowerCase()) ||
        row.supplier.toLowerCase().includes(search.toLowerCase()) ||
        row.description.toLowerCase().includes(search.toLowerCase());
      const matchesSource = !sourceFilter || row.role === sourceFilter;
      const matchesCategory = !categoryFilter || row.category === categoryFilter;
      return matchesSearch && matchesSource && matchesCategory;
    });
  }, [rows, search, sourceFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / ROWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filteredRows.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  function handleExport() {
    downloadCsv(
      "petty-cash-ledger.csv",
      [
        { key: "date", label: "Date" },
        { key: "person", label: "Staff" },
        { key: "category", label: "Category" },
        { key: "supplier", label: "Supplier" },
        { key: "description", label: "Description" },
        { key: "amount", label: "Amount" },
      ],
      filteredRows
    );
    showToast(`Exported ${filteredRows.length} ledger entries.`);
  }

  function handleSaveEntry(form) {
    const today = new Date();
    const newRow = {
      id: Date.now(),
      date: String(today.getDate()).padStart(2, "0"),
      month: today.toLocaleString("en-US", { month: "short" }),
      year: String(today.getFullYear()),
      person: form.assignee || "You",
      role: "Admin",
      initials: "AD",
      category:
        form.category.charAt(0).toUpperCase() + form.category.slice(1) ||
        "Other",
      supplier: form.vendor || "—",
      description: form.description || "Manual ledger entry",
      amount: `$${Number(form.amount).toFixed(2)}`,
      receipt: false,
    };
    setRows((prev) => [newRow, ...prev]);
    setPage(1);
  }

  function handleDeleteRow(id) {
    setRows((prev) => prev.filter((r) => r.id !== id));
    showToast("Entry deleted.");
  }

  return (
    <>
      <TopBar
        breadcrumb={["Admin", "Petty Cash"]}
        tabs={topTabs}
        actions={
          <>
            <button
              onClick={handleExport}
              className="hidden sm:block border border-outline-variant text-on-surface px-4 py-2 rounded-lg font-label-md text-label-md uppercase hover:bg-surface-container-highest/50 transition-all"
            >
              Export
            </button>
            <button
              onClick={() => setDrawerOpen(true)}
              className="bg-primary-container text-on-primary px-4 py-2 rounded-lg font-label-md text-label-md uppercase hover:bg-primary transition-all shadow-sm"
            >
              New Entry
            </button>
          </>
        }
      />

      <main className="flex-1 overflow-y-auto p-margin-page bg-background">
        <div className="max-w-container-max mx-auto space-y-stack-lg">
          {/* Page Header */}
          <div>
            <h2 className="font-display-lg text-display-lg text-on-surface">
              Unified Petty Cash Ledger
            </h2>
            <p className="font-body-md text-body-md text-secondary mt-1">
              Real-time oversight of administrative and operational cash
              flow.
            </p>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="flex justify-between items-start mb-4">
                <span className="font-label-md text-label-md uppercase text-secondary">
                  Monthly Allocation
                </span>
                <div className="p-2 bg-surface-container-low rounded-lg">
                  <span className="material-symbols-outlined text-tertiary">
                    account_balance_wallet
                  </span>
                </div>
              </div>
              <div className="font-headline-md text-headline-md text-on-surface">
                $5,000.00
              </div>
              <div className="mt-4 h-12 w-full bg-surface-container-low rounded-lg relative overflow-hidden flex items-end opacity-50">
                <div className="w-full h-1 bg-outline-variant" />
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="flex justify-between items-start mb-4">
                <span className="font-label-md text-label-md uppercase text-secondary">
                  Total Expenses
                </span>
                <div className="p-2 bg-error-container rounded-lg">
                  <span className="material-symbols-outlined text-error">
                    trending_down
                  </span>
                </div>
              </div>
              <div className="font-headline-md text-headline-md text-on-surface">
                $2,145.50
              </div>
              <div className="mt-4 h-12 w-full relative flex items-end pb-2">
                <svg
                  className="w-full h-full stroke-primary-container fill-none"
                  preserveAspectRatio="none"
                  viewBox="0 0 100 30"
                >
                  <path d="M0,25 L20,20 L40,28 L60,15 L80,22 L100,5" strokeWidth="2" />
                </svg>
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300 border-l-4 border-l-primary">
              <div className="flex justify-between items-start mb-4">
                <span className="font-label-md text-label-md uppercase text-secondary">
                  Remaining Balance
                </span>
                <div className="p-2 bg-tertiary-fixed rounded-lg">
                  <span className="material-symbols-outlined text-on-tertiary-fixed">
                    savings
                  </span>
                </div>
              </div>
              <div className="font-headline-md text-headline-md text-on-surface">
                $2,854.50
              </div>
              <div className="mt-4 h-12 w-full relative flex items-end pb-2">
                <svg
                  className="w-full h-full stroke-tertiary fill-none"
                  preserveAspectRatio="none"
                  viewBox="0 0 100 30"
                >
                  <path d="M0,5 L20,10 L40,8 L60,15 L80,12 L100,25" strokeWidth="2" />
                </svg>
              </div>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="flex justify-between items-start mb-4">
                <span className="font-label-md text-label-md uppercase text-secondary">
                  Total Owed to Staff
                </span>
                <div className="p-2 bg-surface-container-high rounded-lg">
                  <span className="material-symbols-outlined text-on-surface-variant">
                    receipt_long
                  </span>
                </div>
              </div>
              <div className="font-headline-md text-headline-md text-on-surface">
                $340.00
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#f1f5ff] text-[#0b1c30] font-label-md text-label-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#49596e]" />{" "}
                  {rows.filter((r) => r.pending).length} Pending
                </span>
              </div>
            </div>
          </div>

          {/* Ledger */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm flex flex-col overflow-hidden">
            {/* Filters */}
            <div className="p-4 border-b border-outline-variant bg-surface-bright flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-[200px] relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-[20px]">
                  search
                </span>
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="w-full h-10 pl-10 pr-4 rounded-lg border border-outline-variant bg-surface-container-lowest focus:border-primary-container focus:ring-1 focus:ring-primary-container/20 font-body-md text-body-md transition-shadow"
                  placeholder="Search ledger..."
                  type="text"
                />
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <select
                  value={sourceFilter}
                  onChange={(e) => {
                    setSourceFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface"
                >
                  <option value="">All Sources</option>
                  <option value="Admin">Admin</option>
                  <option value="Office Boy">Office Boy</option>
                </select>
                <select className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface">
                  <option value="">Date Range (All)</option>
                  <option value="today">Today</option>
                  <option value="this_week">This Week</option>
                  <option value="this_month">This Month</option>
                </select>
                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface"
                >
                  <option value="">Category (All)</option>
                  <option value="Fuel">Fuel</option>
                  <option value="Food">Food &amp; Beverage</option>
                  <option value="Courier">Courier</option>
                  <option value="Supplies">Office Supplies</option>
                </select>
                <button
                  onClick={() => setShowMoreFilters((s) => !s)}
                  className={`h-10 px-4 rounded-lg border transition-colors font-label-md text-label-md uppercase flex items-center gap-2 ${
                    showMoreFilters
                      ? "border-primary bg-primary-container/10 text-primary"
                      : "border-outline-variant bg-transparent text-secondary hover:bg-surface-container-low"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    filter_list
                  </span>
                  More Filters
                </button>
              </div>
              {showMoreFilters && (
                <div className="w-full flex flex-wrap items-center gap-3 pt-3 border-t border-outline-variant/60">
                  <span className="font-label-md text-label-md text-secondary">
                    Quick filters:
                  </span>
                  <button
                    onClick={() => setCategoryFilter("")}
                    className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant text-xs hover:bg-surface-container-highest transition-colors"
                  >
                    Clear category
                  </button>
                  <button
                    onClick={() => {
                      setSearch("");
                      setSourceFilter("");
                      setCategoryFilter("");
                      setPage(1);
                      showToast("Filters reset.");
                    }}
                    className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant text-xs hover:bg-surface-container-highest transition-colors"
                  >
                    Reset all
                  </button>
                </div>
              )}
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface border-b border-outline-variant">
                    <th className="py-3 px-4 font-label-md text-label-md uppercase text-secondary font-medium whitespace-nowrap">
                      Date
                    </th>
                    <th className="py-3 px-4 font-label-md text-label-md uppercase text-secondary font-medium">
                      Source / Staff
                    </th>
                    <th className="py-3 px-4 font-label-md text-label-md uppercase text-secondary font-medium">
                      Category
                    </th>
                    <th className="py-3 px-4 font-label-md text-label-md uppercase text-secondary font-medium">
                      Supplier
                    </th>
                    <th className="py-3 px-4 font-label-md text-label-md uppercase text-secondary font-medium w-1/3">
                      Description
                    </th>
                    <th className="py-3 px-4 font-label-md text-label-md uppercase text-secondary font-medium text-right">
                      Amount
                    </th>
                    <th className="py-3 px-4 font-label-md text-label-md uppercase text-secondary font-medium text-center">
                      Receipt
                    </th>
                    <th className="py-3 px-4 font-label-md text-label-md uppercase text-secondary font-medium text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {pageRows.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-secondary font-body-md text-body-md">
                        No entries match your filters.
                      </td>
                    </tr>
                  )}
                  {pageRows.map((row) => (
                    <tr
                      key={row.id}
                      className={`hover:bg-surface-container-lowest/50 group transition-colors ${
                        row.pending ? "bg-[#fef2f2]/30" : ""
                      }`}
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-body-md text-body-md text-on-surface">
                          {row.date}
                        </div>
                        <div className="font-body-md text-body-md text-on-surface">
                          {row.month}
                        </div>
                        <div className="font-label-md text-label-md text-secondary">
                          {row.year}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold uppercase shrink-0">
                            {row.initials}
                          </span>
                          <div>
                            <div className="font-body-md text-body-md text-on-surface">
                              {row.person}
                            </div>
                            <div className="font-label-md text-label-md text-secondary">
                              {row.role}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-surface-container-high text-on-surface-variant font-label-md text-label-md whitespace-nowrap">
                          <span className="material-symbols-outlined text-[14px]">
                            {CATEGORY_ICONS[row.category] || "receipt_long"}
                          </span>{" "}
                          {row.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-on-surface font-medium whitespace-nowrap">
                        {row.supplier}
                      </td>
                      <td className="py-3 px-4 text-on-surface">
                        {row.description}
                        {row.note && (
                          <span className="text-secondary text-sm block">
                            {row.note}
                          </span>
                        )}
                        {row.tag && (
                          <span className="inline-flex items-center gap-1 ml-2 px-1.5 py-0.5 rounded bg-surface-container-low text-secondary text-xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />{" "}
                            {row.tag}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-sm text-mono-sm text-on-surface font-medium whitespace-nowrap">
                        {row.amount}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {row.receipt ? (
                          <button
                            onClick={() => setPreviewRow(row)}
                            className="text-primary hover:bg-primary-container/10 p-1.5 rounded transition-colors"
                            title="View Receipt"
                          >
                            <span className="material-symbols-outlined text-[20px]">
                              receipt
                            </span>
                          </button>
                        ) : (
                          <span className="text-secondary/50 material-symbols-outlined text-[20px] cursor-not-allowed">
                            receipt_long
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Dropdown
                          width="w-40"
                          trigger={
                            <button className="text-secondary hover:text-on-surface p-1 rounded transition-colors">
                              <span className="material-symbols-outlined text-[20px]">
                                more_vert
                              </span>
                            </button>
                          }
                        >
                          <div className="p-1">
                            <button
                              onClick={() => showToast(`Editing entry for ${row.supplier}...`)}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-surface-container-low text-on-surface font-body-md text-body-md text-sm transition-colors"
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                edit
                              </span>
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteRow(row.id)}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-error-container text-error font-body-md text-body-md text-sm transition-colors"
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                delete
                              </span>
                              Delete
                            </button>
                          </div>
                        </Dropdown>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="p-4 border-t border-outline-variant bg-surface flex items-center justify-between">
              <div className="font-body-md text-body-md text-secondary">
                Showing {pageRows.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1}
                {" "}to {(currentPage - 1) * ROWS_PER_PAGE + pageRows.length} of{" "}
                {filteredRows.length} entries
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1 rounded text-secondary hover:bg-surface-container-high transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined">
                    chevron_left
                  </span>
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded font-label-md text-label-md flex items-center justify-center transition-colors ${
                      p === currentPage
                        ? "bg-primary-container text-on-primary"
                        : "text-secondary hover:bg-surface-container-high"
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1 rounded text-secondary hover:bg-surface-container-high transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <NewLedgerEntryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSaveEntry}
      />

      <Modal
        open={!!previewRow}
        onClose={() => setPreviewRow(null)}
        title="Receipt Preview"
        subtitle={previewRow?.supplier}
        footer={
          <button
            onClick={() => setPreviewRow(null)}
            className="flex-1 h-10 rounded-lg font-label-md text-label-md text-on-primary bg-primary-container hover:bg-primary transition-colors"
          >
            Close
          </button>
        }
      >
        {previewRow && (
          <div className="flex flex-col items-center gap-4 py-6 bg-surface-container-low rounded-lg border border-dashed border-outline-variant">
            <span className="material-symbols-outlined text-6xl text-secondary">
              receipt_long
            </span>
            <div className="text-center">
              <p className="font-body-md text-body-md text-on-surface font-medium">
                {previewRow.supplier}
              </p>
              <p className="font-label-md text-label-md text-secondary">
                {previewRow.date} {previewRow.month} {previewRow.year} •{" "}
                {previewRow.amount}
              </p>
              <p className="font-label-md text-label-md text-secondary mt-2 max-w-xs">
                {previewRow.description}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
