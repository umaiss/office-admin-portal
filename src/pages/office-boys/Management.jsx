import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Avatar from "../../components/ui/Avatar.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import StaffDrawer from "../../components/office-boys/StaffDrawer.jsx";
import Modal from "../../components/common/Modal.jsx";
import { downloadCsv } from "../../utils/exportCsv.js";
import { useToast } from "../../context/ToastContext.jsx";

const AHMED_PHOTO =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAuAuu-KEyXlJELdM6S5twovtcvqMSADaTBDYpiYCyjM31uT_R7SB6rhF0gQlYt4kFtZZB2jM41sggbbI8lrn52-6Hb1R3wAUViHtHG49i1cJeh3G-PUGs6rH45A9kTWZlTL5ZEtTKVDhQzd7puCc9qKnJhQXzA0LHCcBF-fSwevuQix45Kp7zOL4OLp54t-MCHYn0LhyN3LSRfSoke0YrwhpTIEDdv3ctTDljaw-JmYV1H5slKsErX";
const USMAN_PHOTO =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDAzJS9fbx5-cmNqzfELK5QYXQPdtj9FqUtQBW0MR3zOk3whvyzoRHLHT8IqcBA6zxqbbslgj-W40NNURT267xI-nypOsz28Qu-RX3QjsVIqxJ1XR4GRNIC8FF5TeaI6baP43N3VoUhRwQCDCW0bL9N7l9VuYUVr4CFj_8gveqgDnCgKu4yankUSOcr2B9K8Cke6bzj3Qr-5FAkSfj4Qcd356aQSEsSytiK_1VA-8Sx0fIgxEPWWrLh";

const initialStaffCards = [
  {
    slug: "ahmed-ali",
    name: "Ahmed Ali",
    id: "OB-0142",
    photo: AHMED_PHOTO,
    dotColor: "bg-green-500",
    status: "On Task",
    activity: "Depositing Cheque at HBL",
    activityIcon: "account_balance",
    activityAccent: true,
    totalOwed: "Rs. 3,467.50",
    distance: "42 km",
    rate: "Rs. 11/km",
    mileageReimb: "Rs. 462",
    actionLabel: "Details",
    actionIcon: "arrow_forward",
    taskHistory: [
      { time: "09:15 AM", title: "Stationery Run", amount: "Rs. 1500" },
      { time: "11:30 AM", title: "Client Delivery (F-8)", amount: "-" },
      {
        time: "02:00 PM",
        title: "Bank Cheque Dep.",
        amount: "Rs. 3000",
        highlight: true,
      },
    ],
  },
  {
    slug: "bilal-khan",
    name: "Bilal Khan",
    id: "OB-0118",
    initials: "BK",
    dotColor: "bg-blue-500",
    status: "Available",
    activity: "At Station (Head Office)",
    activityIcon: "chair",
    totalOwed: "Rs. 4,200",
    distance: "18 km",
    rate: "Rs. 11/km",
    mileageReimb: "Rs. 198",
    actionLabel: "Assign Task",
    actionIcon: "assignment_add",
    taskHistory: [
      { time: "10:00 AM", title: "Office Supplies", amount: "Rs. 800" },
      { time: "01:15 PM", title: "Bank Visit", amount: "-" },
    ],
  },
  {
    slug: "usman-tariq",
    name: "Usman Tariq",
    id: "OB-0089",
    photo: USMAN_PHOTO,
    grayscale: true,
    dotColor: "bg-gray-400",
    status: "Offline",
    activity: "Shift Ended at 5:00 PM",
    activityIcon: "schedule",
    muted: true,
    totalOwed: "Rs. 1,250",
    distance: "12 km",
    rate: "Rs. 11/km",
    mileageReimb: "Rs. 132",
    actionLabel: "Settle",
    actionIcon: "payments",
    taskHistory: [
      { time: "09:00 AM", title: "Fuel Refill", amount: "Rs. 1250" },
    ],
  },
];

const recentActivity = [
  {
    staff: "Ahmed Ali",
    photo: AHMED_PHOTO,
    task: "Cash Deposit",
    time: "Oct 24, 02:15 PM",
    status: "Completed",
    location: "HBL Main Branch",
  },
  {
    staff: "Bilal Khan",
    initials: "BK",
    task: "Document Delivery",
    time: "Oct 24, 01:45 PM",
    status: "In Progress",
    location: "F-7 Markaz",
  },
  {
    staff: "Usman Tariq",
    photo: USMAN_PHOTO,
    grayscale: true,
    task: "Fuel Refill",
    time: "Oct 24, 11:20 AM",
    status: "Cancelled",
    location: "PSO Blue Area",
  },
];

const initialReimbursements = [
  {
    id: "r1",
    staff: "Ahmed Ali",
    staffId: "OB-0142",
    photo: AHMED_PHOTO,
    date: "Oct 24, 2023",
    mode: "Motorbike",
    distance: "24.5 km",
    rate: "Rs. 15",
    total: "Rs. 367.50",
    status: "Processing",
  },
  {
    id: "r2",
    staff: "Bilal Khan",
    staffId: "OB-0118",
    initials: "BK",
    date: "Oct 23, 2023",
    mode: "Car",
    distance: "120 km",
    rate: "Rs. 35",
    total: "Rs. 4,200",
    status: "Unpaid",
  },
];

const STATUS_CYCLE = ["All", "On Task", "Available", "Offline"];

export default function Management() {
  const [activeStaff, setActiveStaff] = useState(null);
  const [staffCards, setStaffCards] = useState(initialStaffCards);
  const [reimbursements, setReimbursements] = useState(initialReimbursements);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [assignModal, setAssignModal] = useState(null);
  const [taskTitle, setTaskTitle] = useState("");
  const navigate = useNavigate();
  const { showToast } = useToast();

  const filteredStaff = useMemo(() => {
    return staffCards.filter((s) => {
      const matchesSearch =
        !search ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "All" || s.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [staffCards, search, statusFilter]);

  function cycleStatusFilter() {
    const idx = STATUS_CYCLE.indexOf(statusFilter);
    setStatusFilter(STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length]);
  }

  function handleCardAction(e, staff) {
    e.stopPropagation();
    if (staff.actionLabel === "Details") {
      setActiveStaff(staff);
    } else if (staff.actionLabel === "Assign Task") {
      setAssignModal(staff);
      setTaskTitle("");
    } else if (staff.actionLabel === "Settle") {
      setStaffCards((prev) =>
        prev.map((s) =>
          s.slug === staff.slug ? { ...s, totalOwed: "Rs. 0.00" } : s
        )
      );
      showToast(`${staff.totalOwed} settled with ${staff.name}.`);
    }
  }

  function confirmAssignTask() {
    if (!taskTitle.trim()) {
      showToast("Please enter a task description.", "error");
      return;
    }
    showToast(`"${taskTitle}" assigned to ${assignModal.name}.`);
    setAssignModal(null);
  }

  function handleExportReimbursements() {
    downloadCsv(
      "travel-fuel-reimbursements.csv",
      [
        { key: "staff", label: "Staff Name" },
        { key: "date", label: "Date" },
        { key: "mode", label: "Travel Mode" },
        { key: "distance", label: "Distance" },
        { key: "rate", label: "Rate/km" },
        { key: "total", label: "Total Owed" },
        { key: "status", label: "Status" },
      ],
      reimbursements
    );
    showToast("Reimbursement report exported.");
  }

  function handleSettleReimbursement(id) {
    setReimbursements((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "Processing" } : r))
    );
    showToast("Payment settlement initiated.");
  }

  return (
    <>
      {/* Page Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
            Field Staff Management
          </h2>
          <p className="font-body-md text-body-md text-secondary mt-1">
            Monitor real-time status and financial obligations of office
            runners.
          </p>
        </div>
        <div className="flex flex-1 max-w-md gap-3">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-sm">
              search
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 h-10 border border-outline-variant rounded-lg bg-surface focus:border-primary focus:ring-1 focus:ring-primary/20 focus:outline-none font-body-md text-body-md text-on-surface transition-all shadow-sm"
              placeholder="Search staff..."
              type="text"
            />
          </div>
          <button
            onClick={cycleStatusFilter}
            className="h-10 px-4 border border-outline-variant rounded-lg bg-surface text-secondary font-label-md text-label-md flex items-center gap-2 hover:bg-surface-container-low transition-colors shadow-sm shrink-0"
            title="Click to cycle status filter"
          >
            <span className="material-symbols-outlined text-sm">
              filter_list
            </span>
            {statusFilter}
          </button>
        </div>
      </div>

      {/* Staff Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
        {filteredStaff.length === 0 && (
          <p className="col-span-full text-center py-10 text-secondary font-body-md text-body-md">
            No staff match your search/filter.
          </p>
        )}
        {filteredStaff.map((staff) => (
          <div
            key={staff.slug}
            onClick={() => setActiveStaff(staff)}
            className={`bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden cursor-pointer ${
              staff.muted ? "opacity-75" : ""
            }`}
          >
            <div className="p-5 border-b border-outline-variant/50 flex justify-between items-start">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Avatar
                    src={staff.photo}
                    alt={staff.name}
                    initials={staff.initials}
                    size="w-12 h-12"
                    grayscale={staff.grayscale}
                  />
                  <div
                    className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-surface-container-lowest ${staff.dotColor}`}
                  />
                </div>
                <div>
                  <h3 className="font-headline-md text-headline-md text-on-surface text-base">
                    {staff.name}
                  </h3>
                  <p className="font-body-md text-body-md text-secondary text-xs mt-0.5">
                    ID: {staff.id}
                  </p>
                </div>
              </div>
              <StatusBadge label={staff.status} />
            </div>
            <div className="p-5 space-y-4 bg-surface/50">
              <div>
                <p className="font-label-md text-label-md text-secondary uppercase text-[10px] mb-1">
                  Current Activity
                </p>
                <p
                  className={`font-body-md text-body-md font-medium flex items-center gap-2 ${
                    staff.muted ? "text-secondary" : "text-on-surface"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-sm ${
                      staff.activityAccent ? "text-primary" : ""
                    }`}
                  >
                    {staff.activityIcon}
                  </span>
                  {staff.activity}
                </p>
              </div>
              <div className="flex justify-between items-end pt-2 border-t border-outline-variant/30">
                <div>
                  <p className="font-label-md text-label-md text-secondary uppercase text-[10px] mb-1">
                    Amount Owed
                  </p>
                  <p
                    className={`font-mono-sm text-mono-sm font-semibold text-lg ${
                      staff.muted ? "text-primary" : "text-on-surface"
                    }`}
                  >
                    {staff.totalOwed}
                  </p>
                </div>
                <button
                  onClick={(e) => handleCardAction(e, staff)}
                  className="text-primary font-label-md text-label-md hover:underline text-xs flex items-center"
                >
                  {staff.actionLabel}
                  <span className="material-symbols-outlined text-[14px] ml-1">
                    {staff.actionIcon}
                  </span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Task Activity */}
      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant flex justify-between items-center">
          <h3 className="font-headline-md text-headline-md text-on-surface font-bold">
            Recent Task Activity
          </h3>
          <button
            onClick={() => navigate("/office-boys/task-activity")}
            className="text-primary font-label-md text-label-md hover:underline flex items-center gap-1"
          >
            View All Activity
            <span className="material-symbols-outlined text-sm">
              arrow_forward
            </span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-bright border-b border-outline-variant font-label-md text-label-md text-secondary">
              <tr>
                <th className="py-3 px-6 font-medium">Staff Name</th>
                <th className="py-3 px-6 font-medium">Task Description</th>
                <th className="py-3 px-6 font-medium">Date &amp; Time</th>
                <th className="py-3 px-6 font-medium">Status</th>
                <th className="py-3 px-6 font-medium">Location</th>
              </tr>
            </thead>
            <tbody className="font-body-md text-body-md divide-y divide-outline-variant/50">
              {recentActivity.map((row, i) => (
                <tr
                  key={i}
                  className="hover:bg-surface-container-low/30 transition-colors"
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={row.photo}
                        initials={row.initials}
                        grayscale={row.grayscale}
                        alt={row.staff}
                      />
                      <span className="font-medium text-on-surface">
                        {row.staff}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-secondary">{row.task}</td>
                  <td className="py-4 px-6 text-secondary">{row.time}</td>
                  <td className="py-4 px-6">
                    <StatusBadge label={row.status} />
                  </td>
                  <td className="py-4 px-6 text-secondary">
                    {row.location}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Travel & Fuel Reimbursements */}
      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant flex justify-between items-center">
          <h3 className="font-headline-md text-headline-md text-on-surface font-bold">
            Travel &amp; Fuel Reimbursements
          </h3>
          <button
            onClick={handleExportReimbursements}
            className="text-primary font-label-md text-label-md hover:underline flex items-center gap-1"
          >
            Export Report
            <span className="material-symbols-outlined text-sm">
              download
            </span>
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-bright border-b border-outline-variant font-label-md text-label-md text-secondary">
              <tr>
                <th className="py-3 px-6 font-medium">Staff Name</th>
                <th className="py-3 px-6 font-medium">Date</th>
                <th className="py-3 px-6 font-medium">Travel Mode</th>
                <th className="py-3 px-6 font-medium">Distance (km)</th>
                <th className="py-3 px-6 font-medium">Rate/km</th>
                <th className="py-3 px-6 font-medium">Total Owed</th>
                <th className="py-3 px-6 font-medium">Status</th>
                <th className="py-3 px-6 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="font-body-md text-body-md divide-y divide-outline-variant/50">
              {reimbursements.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-surface-container-low/30 transition-colors"
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={row.photo}
                        initials={row.initials}
                        alt={row.staff}
                      />
                      <div>
                        <p className="font-medium text-on-surface">
                          {row.staff}
                        </p>
                        <p className="text-[10px] text-secondary">
                          {row.staffId}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-secondary">{row.date}</td>
                  <td className="py-4 px-6 text-secondary">{row.mode}</td>
                  <td className="py-4 px-6 text-secondary">
                    {row.distance}
                  </td>
                  <td className="py-4 px-6 text-secondary">{row.rate}</td>
                  <td className="py-4 px-6 font-semibold text-on-surface">
                    {row.total}
                  </td>
                  <td className="py-4 px-6">
                    <StatusBadge label={row.status} />
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => handleSettleReimbursement(row.id)}
                      className="text-primary font-label-md text-label-md hover:underline"
                    >
                      Settle Payment
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <StaffDrawer
        staff={activeStaff}
        open={!!activeStaff}
        onClose={() => setActiveStaff(null)}
      />

      <Modal
        open={!!assignModal}
        onClose={() => setAssignModal(null)}
        title="Assign Task"
        subtitle={assignModal ? `Assigning to ${assignModal.name}` : ""}
        footer={
          <>
            <button
              onClick={() => setAssignModal(null)}
              className="flex-1 h-10 rounded-lg font-label-md text-label-md border border-outline-variant hover:bg-surface-container-low transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmAssignTask}
              className="flex-1 h-10 rounded-lg font-label-md text-label-md text-on-primary bg-primary-container hover:bg-primary transition-colors"
            >
              Assign
            </button>
          </>
        }
      >
        <div className="space-y-2">
          <label className="font-label-md text-label-md text-on-surface-variant font-medium">
            Task Description
          </label>
          <textarea
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="e.g. Deliver documents to Floor 3"
            className="w-full p-3 border border-outline-variant rounded focus:outline-none focus:border-primary min-h-[80px] font-body-md text-body-md"
            autoFocus
          />
        </div>
      </Modal>
    </>
  );
}
