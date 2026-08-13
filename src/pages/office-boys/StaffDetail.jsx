import React, { useMemo, useState } from "react";
import TopBar from "../../components/layout/TopBar.jsx";
import NewLedgerEntryDrawer from "../../components/petty-cash/NewLedgerEntryDrawer.jsx";
import { downloadCsv } from "../../utils/exportCsv.js";
import { useToast } from "../../context/ToastContext.jsx";

const travelHistory = [
  {
    id: "TSK-9902",
    time: "Today, 10:45 AM",
    origin: "Head Office, Shahrah-e-Faisal",
    destination: "Client Site, Clifton Block 5",
    distance: "14.2 km",
  },
  {
    id: "TSK-9891",
    time: "Yesterday, 04:15 PM",
    origin: "Head Office",
    destination: "Meezan Bank, Tariq Road",
    distance: "6.8 km",
  },
  {
    id: "TSK-9875",
    time: "Oct 24, 11:30 AM",
    origin: "Stationery Market, Saddar",
    destination: "Head Office",
    distance: "8.5 km",
  },
  {
    id: "TSK-9860",
    time: "Oct 23, 09:00 AM",
    origin: "Head Office",
    destination: "Courier Office, DHA",
    distance: "12.0 km",
  },
  {
    id: "TSK-9852",
    time: "Oct 22, 02:45 PM",
    origin: "Vendor Site, Korangi",
    destination: "Head Office",
    distance: "22.4 km",
  },
  {
    id: "TSK-9840",
    time: "Oct 21, 03:30 PM",
    origin: "Head Office",
    destination: "Printing Press, Gulshan",
    distance: "9.1 km",
  },
  {
    id: "TSK-9828",
    time: "Oct 20, 11:00 AM",
    origin: "Warehouse, SITE Area",
    destination: "Head Office",
    distance: "17.6 km",
  },
  {
    id: "TSK-9815",
    time: "Oct 19, 09:45 AM",
    origin: "Head Office",
    destination: "Bank Al Habib, Tariq Road",
    distance: "5.4 km",
  },
];

const expenseHistory = [
  {
    ref: "EXP-4409",
    date: "Oct 25, 2023",
    category: "Fuel / Mileage",
    icon: "local_gas_station",
    description: "Weekly fuel allowance claim",
    status: "Pending",
    statusColor: "bg-surface-container-highest text-secondary border-outline-variant",
    amount: "1,500.00",
  },
  {
    ref: "EXP-4382",
    date: "Oct 24, 2023",
    category: "Office Supplies",
    icon: "inventory_2",
    description: "Stationery purchase for HR dept",
    status: "Approved",
    statusColor: "bg-[#e6f4ea] text-[#137333] border-[#ceead6]",
    amount: "4,250.00",
  },
  {
    ref: "EXP-4350",
    date: "Oct 22, 2023",
    category: "Maintenance",
    icon: "build",
    description: "Bike oil change and minor repair",
    status: "Approved",
    statusColor: "bg-[#e6f4ea] text-[#137333] border-[#ceead6]",
    amount: "2,800.00",
  },
  {
    ref: "EXP-4311",
    date: "Oct 18, 2023",
    category: "Pantry",
    icon: "local_cafe",
    description: "Milk and sugar for office kitchen",
    status: "Approved",
    statusColor: "bg-[#e6f4ea] text-[#137333] border-[#ceead6]",
    amount: "1,150.00",
  },
];

const tabs = [
  { label: "Management", to: "/office-boys", end: true },
  { label: "Travel Analytics", to: "/office-boys/travel-analytics" },
  { label: "Financials", current: true },
  { label: "Task Activity", to: "/office-boys/task-activity" },
];

export default function StaffDetail() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showAllTravel, setShowAllTravel] = useState(false);
  const { showToast } = useToast();

  const filteredExpenses = useMemo(() => {
    if (!search) return expenseHistory;
    return expenseHistory.filter(
      (e) =>
        e.description.toLowerCase().includes(search.toLowerCase()) ||
        e.category.toLowerCase().includes(search.toLowerCase()) ||
        e.ref.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  const visibleTravel = showAllTravel ? travelHistory : travelHistory.slice(0, 5);

  function handleExport() {
    downloadCsv(
      "ahmed-ali-expense-history.csv",
      [
        { key: "ref", label: "Ref ID" },
        { key: "date", label: "Date" },
        { key: "category", label: "Category" },
        { key: "description", label: "Description" },
        { key: "status", label: "Status" },
        { key: "amount", label: "Amount (Rs)" },
      ],
      filteredExpenses
    );
    showToast("Expense history exported.");
  }

  return (
    <>
      <TopBar
        breadcrumb={["Office Boys", "Ahmed Ali"]}
        tabs={tabs}
        actions={
          <>
            <button
              onClick={handleExport}
              className="hidden md:flex items-center gap-2 px-4 py-2 rounded-lg bg-surface border border-outline-variant text-on-surface hover:bg-surface-container-high transition-all font-label-md text-label-md uppercase"
            >
              <span className="material-symbols-outlined text-sm">
                download
              </span>
              Export
            </button>
            <button
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors shadow-sm font-label-md text-label-md uppercase"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              New Entry
            </button>
          </>
        }
      />

      <main className="flex-1 overflow-y-auto p-margin-page space-y-stack-lg bg-background">
        {/* Staff Header Profile Card */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-lg shadow-sm">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-surface-variant shadow-sm shrink-0">
              <img
                alt="Ahmed Ali"
                className="w-full h-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB0ThVKTn8aXpvCDAsQ-R4N4Tk1xRblz4FzXez1B4-kYVt9O1Eautn8yxqvBRE1WpqEfcdnn8BBrQTA_kc9ZseEmDecNBzTxfP_1NLbr7odvNU52RAwnqnETrmjq0ED-8CJCZS24f_anpMXEEkzuRlRVlbM6UwcFYMsiUEOMCvsAOCjdj5q_fezibKUQ-HEv-lnKsqJkZt1VtNGAiqayvMfaEFl1fjcDKP-yFvTnJh080befOwHdzAF"
              />
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="font-headline-lg text-headline-lg text-on-surface">
                Ahmed Ali
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono-sm text-mono-sm text-secondary bg-surface-container-low px-2 py-0.5 rounded">
                  ID: EMP-8042
                </span>
                <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#e6f4ea] text-[#137333] border border-[#ceead6] font-label-md text-label-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#137333]" />
                  On Task
                </span>
                <span className="font-body-md text-body-md text-tertiary flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">
                    directions_car
                  </span>
                  Honda CD70 (KHI-402)
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-start sm:items-end gap-2">
            <span className="font-label-md text-label-md text-secondary uppercase tracking-wider">
              Current Location
            </span>
            <div className="flex items-center gap-2 text-on-surface font-body-md text-body-md bg-surface-container-low px-3 py-1.5 rounded-lg border border-outline-variant">
              <span
                className="material-symbols-outlined text-primary text-sm"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                location_on
              </span>
              Clifton Block 5, Karachi
            </div>
          </div>
        </div>

        {/* Financial Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-md flex flex-col justify-between shadow-sm hover:-translate-y-0.5 transition-transform duration-200 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4 z-10">
              <span className="font-label-md text-label-md text-secondary uppercase tracking-wider">
                Total Amount Owed
              </span>
              <span className="material-symbols-outlined text-primary bg-primary-fixed/30 p-1 rounded">
                account_balance_wallet
              </span>
            </div>
            <div className="z-10">
              <span className="font-headline-md text-headline-md text-on-surface block">
                Rs. 2,450.00
              </span>
              <span className="font-label-md text-label-md text-[#b3261e] flex items-center gap-1 mt-1">
                <span className="material-symbols-outlined text-sm">
                  trending_up
                </span>{" "}
                +12% this week
              </span>
            </div>
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary-fixed/20 rounded-full blur-xl" />
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-md flex flex-col justify-between shadow-sm hover:-translate-y-0.5 transition-transform duration-200">
            <div className="flex items-center justify-between mb-4">
              <span className="font-label-md text-label-md text-secondary uppercase tracking-wider">
                Total Distance
              </span>
              <span className="material-symbols-outlined text-tertiary bg-surface-container-high p-1 rounded">
                route
              </span>
            </div>
            <div>
              <span className="font-headline-md text-headline-md text-on-surface block">
                623 km
              </span>
              <span className="font-label-md text-label-md text-secondary mt-1 block">
                MTD Aggregate
              </span>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-md flex flex-col justify-between shadow-sm hover:-translate-y-0.5 transition-transform duration-200">
            <div className="flex items-center justify-between mb-4">
              <span className="font-label-md text-label-md text-secondary uppercase tracking-wider">
                Mileage Expense
              </span>
              <span className="material-symbols-outlined text-tertiary bg-surface-container-high p-1 rounded">
                local_gas_station
              </span>
            </div>
            <div>
              <span className="font-headline-md text-headline-md text-on-surface block">
                Rs. 6,853.00
              </span>
              <span className="font-label-md text-label-md text-secondary mt-1 block">
                Calculated at Rs. 11/km
              </span>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-stack-md flex flex-col justify-between shadow-sm hover:-translate-y-0.5 transition-transform duration-200">
            <div className="flex items-center justify-between mb-4">
              <span className="font-label-md text-label-md text-secondary uppercase tracking-wider">
                Office Expenses
              </span>
              <span className="material-symbols-outlined text-tertiary bg-surface-container-high p-1 rounded">
                receipt_long
              </span>
            </div>
            <div>
              <span className="font-headline-md text-headline-md text-on-surface block">
                Rs. 12,400.00
              </span>
              <span className="font-label-md text-label-md text-secondary mt-1 block">
                Pending Reimbursement
              </span>
            </div>
          </div>
        </div>

        {/* Travel History */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-outline-variant flex items-center justify-between bg-surface shrink-0">
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Travel History
            </h2>
            <button
              onClick={() => setShowAllTravel((s) => !s)}
              className="text-primary hover:text-primary-container font-label-md text-label-md uppercase flex items-center gap-1 transition-colors"
            >
              {showAllTravel ? "Show Less" : "View All"}
              <span className="material-symbols-outlined text-sm">
                {showAllTravel ? "expand_less" : "arrow_forward"}
              </span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead className="bg-surface">
                <tr>
                  <th className="px-4 py-3 font-label-md text-label-md text-secondary uppercase tracking-wider">
                    Task ID
                  </th>
                  <th className="px-4 py-3 font-label-md text-label-md text-secondary uppercase tracking-wider">
                    Date &amp; Time
                  </th>
                  <th className="px-4 py-3 font-label-md text-label-md text-secondary uppercase tracking-wider">
                    Origin
                  </th>
                  <th className="px-4 py-3 font-label-md text-label-md text-secondary uppercase tracking-wider">
                    Destination
                  </th>
                  <th className="px-4 py-3 font-label-md text-label-md text-secondary uppercase tracking-wider text-right">
                    Distance
                  </th>
                </tr>
              </thead>
              <tbody className="font-body-md text-body-md text-on-surface divide-y divide-outline-variant">
                {visibleTravel.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-surface-container-low transition-colors duration-150"
                  >
                    <td className="px-4 py-3 font-mono-sm text-mono-sm text-tertiary">
                      {row.id}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {row.time}
                    </td>
                    <td
                      className="px-4 py-3 max-w-[150px] truncate"
                      title={row.origin}
                    >
                      {row.origin}
                    </td>
                    <td
                      className="px-4 py-3 max-w-[150px] truncate"
                      title={row.destination}
                    >
                      {row.destination}
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {row.distance}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Expense History */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface shrink-0">
            <h2 className="font-headline-md text-headline-md text-on-surface flex items-center gap-2">
              Expense History
              <span className="bg-surface-container-high text-secondary font-mono-sm px-2 py-0.5 rounded-full text-xs">
                Filter: Ahmed Ali
              </span>
            </h2>
            <div className="flex items-center gap-3">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-sm">
                  search
                </span>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 h-10 w-full sm:w-64 bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-shadow"
                  placeholder="Search entries..."
                  type="text"
                />
              </div>
              <button
                onClick={() => showToast(`${filteredExpenses.length} entries shown.`)}
                className="flex items-center justify-center h-10 px-3 border border-outline-variant rounded-lg bg-surface hover:bg-surface-container-low transition-colors text-secondary"
                title="Filter"
              >
                <span className="material-symbols-outlined text-sm">
                  filter_list
                </span>
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead className="bg-surface">
                <tr>
                  <th className="px-4 py-3 font-label-md text-label-md text-secondary uppercase tracking-wider border-b border-outline-variant">
                    Ref ID
                  </th>
                  <th className="px-4 py-3 font-label-md text-label-md text-secondary uppercase tracking-wider border-b border-outline-variant">
                    Date
                  </th>
                  <th className="px-4 py-3 font-label-md text-label-md text-secondary uppercase tracking-wider border-b border-outline-variant">
                    Category
                  </th>
                  <th className="px-4 py-3 font-label-md text-label-md text-secondary uppercase tracking-wider border-b border-outline-variant">
                    Description
                  </th>
                  <th className="px-4 py-3 font-label-md text-label-md text-secondary uppercase tracking-wider border-b border-outline-variant">
                    Status
                  </th>
                  <th className="px-4 py-3 font-label-md text-label-md text-secondary uppercase tracking-wider border-b border-outline-variant text-right">
                    Amount (Rs)
                  </th>
                </tr>
              </thead>
              <tbody className="font-body-md text-body-md text-on-surface divide-y divide-outline-variant">
                {filteredExpenses.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-secondary">
                      No entries match "{search}".
                    </td>
                  </tr>
                )}
                {filteredExpenses.map((row) => (
                  <tr
                    key={row.ref}
                    className="hover:bg-surface-container-low transition-colors duration-150 group"
                  >
                    <td className="px-4 py-3 font-mono-sm text-mono-sm text-tertiary">
                      {row.ref}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-secondary">
                      {row.date}
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1.5 text-on-surface">
                        <span className="material-symbols-outlined text-sm text-secondary">
                          {row.icon}
                        </span>
                        {row.category}
                      </span>
                    </td>
                    <td
                      className="px-4 py-3 truncate max-w-[200px]"
                      title={row.description}
                    >
                      {row.description}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${row.statusColor}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {row.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-outline-variant bg-surface flex items-center justify-between text-secondary">
            <span className="font-body-md text-body-md">
              Showing {filteredExpenses.length} of {expenseHistory.length} entries
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => showToast("You're on the first page.")}
                className="w-8 h-8 flex items-center justify-center rounded border border-outline-variant hover:bg-surface-container-low transition-colors"
              >
                <span className="material-symbols-outlined text-sm">
                  chevron_left
                </span>
              </button>
              <button
                onClick={() => showToast("No more entries to show.")}
                className="w-8 h-8 flex items-center justify-center rounded border border-outline-variant hover:bg-surface-container-low transition-colors"
              >
                <span className="material-symbols-outlined text-sm">
                  chevron_right
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <NewLedgerEntryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </>
  );
}
