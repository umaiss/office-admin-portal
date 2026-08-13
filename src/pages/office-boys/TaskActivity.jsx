import React, { useMemo, useState } from "react";
import Modal from "../../components/common/Modal.jsx";
import { downloadCsv } from "../../utils/exportCsv.js";
import { useToast } from "../../context/ToastContext.jsx";

const initialTasks = [
  {
    id: "#TSK-8924",
    staff: "Ahmed Raza",
    photo:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDEaS3mtIKsHg5uXZg-u9yKUaTtM7jv6t3opZwU6gX2kG52fTTkIyWkiN0s_GxYGDyeRjnB9l9NHyUu2e_3zKDXUFfWZScn1itoga2IGr8StAhRwj4ZGfrduME_6bYKQWWFSJ1Ku51hRHEQ-CrVfMlc9C0RiFBqimGute-wOhHGy8WDb7nMJk3s4ce0CyI7bN_myz2oWr_aBfSY4r__50OnZXCyyHoDwhccoT70aV7y2J0Y_E7OseF0",
    type: "Cash Deposit",
    typeIcon: "payments",
    location: "HBL Bank, Main Branch",
    datetime: "Oct 24, 10:30 AM",
    duration: "45 mins",
    status: "Completed",
    statusColor: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  {
    id: "#TSK-8925",
    staff: "Usman Ali",
    photo:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDQfmFlWMYhqae2pTxjqtZm5aYbLad-MkPCogflFtIztGcJHprAwNf__eOdgM2rfvkpna2TqE6frR3Oj8q1w2EeN5cqsMYMWtWTyMCJbh2YljTj434_eH2fKEy9KfFyBsIo3kL7f6nSMjkUK3LHxgV-Xr9yDrLJq7Ljyq5WoZIlDjEObYjRLZFRz0uzVngmMxQUtcoISAbWBAEtnpJtjKqb8yQrgHJZg4znP6hzLj51fmZ6Lm_2qh3M",
    type: "Document Delivery",
    typeIcon: "description",
    location: "Client Office, F-8 Markaz",
    datetime: "Oct 24, 11:15 AM",
    duration: "--",
    status: "In Progress",
    statusColor: "bg-blue-50 text-blue-700",
    dot: "bg-blue-500 animate-pulse",
  },
  {
    id: "#TSK-8926",
    staff: "Zain Abbas",
    initials: "ZA",
    type: "Grocery Run",
    typeIcon: "shopping_cart",
    location: "Metro Cash & Carry",
    datetime: "Oct 24, 02:00 PM",
    duration: "--",
    status: "Pending",
    statusColor: "bg-surface-container-high text-secondary",
    dot: "bg-secondary",
  },
  {
    id: "#TSK-8921",
    staff: "Tariq Mehmood",
    photo:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBnw0JNLAl8l5xFyu4TQ3q1HtIIJdoiMeAYFwDRavHhZFvEIr0AmwbwpAyJAEEIY7_czZg6R__m37qD-CGsr8mL-OUjMA8Aq8HmMFNNKgxGMJPaL9Hgfzj3YK3BL_fOxve-obLGSLKOqgDTsI8pFRHdTOq01fbAVJY8ynOILHSEExPbx2H9DND8ey_kF9ILJa87LrIki4rtacoq9OWJ5VmPvcSaUpWoGMWvhs7I-MBjOiz6i_BsM5NV",
    type: "Fuel Refill",
    typeIcon: "local_gas_station",
    location: "Company Vehicle (LEC-1234)",
    datetime: "Oct 23, 05:45 PM",
    duration: "30 mins",
    status: "Completed",
    statusColor: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  {
    id: "#TSK-8919",
    staff: "Zain Abbas",
    initials: "ZA",
    type: "Maintenance",
    typeIcon: "build",
    location: "AC Repair, Main Hall",
    datetime: "Oct 23, 02:00 PM",
    duration: "--",
    status: "Cancelled",
    statusColor: "bg-error-container text-on-error-container",
    dot: "bg-error",
  },
];

const STATUS_STYLES = {
  Completed: { statusColor: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  "In Progress": { statusColor: "bg-blue-50 text-blue-700", dot: "bg-blue-500 animate-pulse" },
  Pending: { statusColor: "bg-surface-container-high text-secondary", dot: "bg-secondary" },
  Cancelled: { statusColor: "bg-error-container text-on-error-container", dot: "bg-error" },
};

const ROWS_PER_PAGE = 5;

export default function TaskActivity() {
  const [tasks, setTasks] = useState(initialTasks);
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [detailTask, setDetailTask] = useState(null);
  const [form, setForm] = useState({ staff: "", type: "", location: "" });
  const { showToast } = useToast();

  const taskTypes = useMemo(() => [...new Set(initialTasks.map((t) => t.type))], []);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesStatus = !statusFilter || t.status === statusFilter;
      const matchesType = !typeFilter || t.type === typeFilter;
      return matchesStatus && matchesType;
    });
  }, [tasks, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / ROWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filteredTasks.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  function handleExport() {
    downloadCsv(
      "task-activity.csv",
      [
        { key: "id", label: "Task ID" },
        { key: "staff", label: "Staff Member" },
        { key: "type", label: "Task Type" },
        { key: "location", label: "Location" },
        { key: "datetime", label: "Date & Time" },
        { key: "status", label: "Status" },
      ],
      filteredTasks
    );
    showToast(`Exported ${filteredTasks.length} tasks.`);
  }

  function handleCreateTask() {
    if (!form.staff.trim() || !form.type.trim() || !form.location.trim()) {
      showToast("Please fill in staff, task type, and location.", "error");
      return;
    }
    const newTask = {
      id: `#TSK-${Math.floor(9000 + Math.random() * 999)}`,
      staff: form.staff,
      initials: form.staff
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2),
      type: form.type,
      typeIcon: "assignment",
      location: form.location,
      datetime: "Just now",
      duration: "--",
      status: "Pending",
      ...STATUS_STYLES.Pending,
    };
    setTasks((prev) => [newTask, ...prev]);
    setForm({ staff: "", type: "", location: "" });
    setNewTaskOpen(false);
    setPage(1);
    showToast(`Task assigned to ${newTask.staff}.`);
  }

  return (
    <>
      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex flex-col gap-1">
            <label className="font-label-md text-label-md text-secondary">
              Date Range
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-sm">
                calendar_today
              </span>
              <input
                className="h-10 pl-10 pr-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-body-md font-body-md focus:border-primary focus:ring-1 focus:ring-primary/20 cursor-pointer w-48"
                type="text"
                readOnly
                value="Today, Oct 24"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-label-md text-label-md text-secondary">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-body-md font-body-md focus:border-primary focus:ring-1 focus:ring-primary/20 w-40 cursor-pointer text-on-surface"
            >
              <option value="">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="In Progress">In Progress</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="font-label-md text-label-md text-secondary">
              Task Type
            </label>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-body-md font-body-md focus:border-primary focus:ring-1 focus:ring-primary/20 w-48 cursor-pointer text-on-surface"
            >
              <option value="">All Types</option>
              {taskTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">
              download
            </span>
            Export
          </button>
          <button
            onClick={() => setNewTaskOpen(true)}
            className="h-10 px-4 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md hover:opacity-90 transition-colors shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            New Task
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface font-label-md text-label-md text-secondary uppercase border-b border-outline-variant">
              <tr>
                <th className="px-6 py-4 font-medium tracking-wider">
                  Task ID
                </th>
                <th className="px-6 py-4 font-medium tracking-wider">
                  Staff Member
                </th>
                <th className="px-6 py-4 font-medium tracking-wider">
                  Task Type
                </th>
                <th className="px-6 py-4 font-medium tracking-wider">
                  Location / Destination
                </th>
                <th className="px-6 py-4 font-medium tracking-wider">
                  Date &amp; Time
                </th>
                <th className="px-6 py-4 font-medium tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-4 font-medium tracking-wider text-right">
                  Status
                </th>
                <th className="px-6 py-4 font-medium tracking-wider text-center">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="font-body-md text-body-md text-on-surface divide-y divide-outline-variant">
              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-secondary">
                    No tasks match your filters.
                  </td>
                </tr>
              )}
              {pageRows.map((t) => (
                <tr
                  key={t.id}
                  className="hover:bg-surface-container-low transition-colors group"
                >
                  <td className="px-6 py-4 whitespace-nowrap font-mono-sm text-mono-sm text-secondary">
                    {t.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      {t.photo ? (
                        <img
                          className="w-8 h-8 rounded-full object-cover"
                          src={t.photo}
                          alt={t.staff}
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center font-bold text-sm">
                          {t.initials}
                        </div>
                      )}
                      <span className="font-medium text-on-surface">
                        {t.staff}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm text-secondary">
                        {t.typeIcon}
                      </span>
                      {t.type}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-secondary">
                    {t.location}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {t.datetime}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-secondary">
                    {t.duration}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-md text-label-md ${t.statusColor}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />
                      {t.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-secondary">
                    <button
                      onClick={() => setDetailTask(t)}
                      className="hover:text-primary transition-colors p-1"
                    >
                      <span className="material-symbols-outlined text-sm">
                        visibility
                      </span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-outline-variant bg-surface flex items-center justify-between">
          <span className="text-secondary font-label-md text-label-md">
            Showing {pageRows.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1} to{" "}
            {(currentPage - 1) * ROWS_PER_PAGE + pageRows.length} of{" "}
            {filteredTasks.length} tasks
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="h-8 px-3 rounded border border-outline-variant text-secondary hover:bg-surface-container-low transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`h-8 w-8 rounded font-medium transition-colors ${
                  p === currentPage
                    ? "bg-primary text-on-primary"
                    : "border border-outline-variant text-secondary hover:bg-surface-container-low"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="h-8 px-3 rounded border border-outline-variant text-secondary hover:bg-surface-container-low transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* New Task Modal */}
      <Modal
        open={newTaskOpen}
        onClose={() => setNewTaskOpen(false)}
        title="New Task"
        subtitle="Assign a new task to a staff member."
        footer={
          <>
            <button
              onClick={() => setNewTaskOpen(false)}
              className="flex-1 h-10 rounded-lg font-label-md text-label-md border border-outline-variant hover:bg-surface-container-low transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreateTask}
              className="flex-1 h-10 rounded-lg font-label-md text-label-md text-on-primary bg-primary-container hover:bg-primary transition-colors"
            >
              Create Task
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="font-label-md text-label-md text-on-surface-variant font-medium">
              Staff Member
            </label>
            <input
              value={form.staff}
              onChange={(e) => setForm((f) => ({ ...f, staff: e.target.value }))}
              placeholder="e.g. Ahmed Raza"
              className="w-full h-10 px-3 border border-outline-variant rounded focus:outline-none focus:border-primary font-body-md text-body-md"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <label className="font-label-md text-label-md text-on-surface-variant font-medium">
              Task Type
            </label>
            <input
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              placeholder="e.g. Document Delivery"
              className="w-full h-10 px-3 border border-outline-variant rounded focus:outline-none focus:border-primary font-body-md text-body-md"
            />
          </div>
          <div className="space-y-2">
            <label className="font-label-md text-label-md text-on-surface-variant font-medium">
              Location / Destination
            </label>
            <input
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              placeholder="e.g. Client Office, F-8 Markaz"
              className="w-full h-10 px-3 border border-outline-variant rounded focus:outline-none focus:border-primary font-body-md text-body-md"
            />
          </div>
        </div>
      </Modal>

      {/* Task Detail Modal */}
      <Modal
        open={!!detailTask}
        onClose={() => setDetailTask(null)}
        title={detailTask?.id}
        subtitle={detailTask?.type}
        footer={
          <button
            onClick={() => setDetailTask(null)}
            className="flex-1 h-10 rounded-lg font-label-md text-label-md text-on-primary bg-primary-container hover:bg-primary transition-colors"
          >
            Close
          </button>
        }
      >
        {detailTask && (
          <div className="space-y-3 font-body-md text-body-md">
            <div className="flex justify-between">
              <span className="text-secondary">Staff Member</span>
              <span className="text-on-surface font-medium">{detailTask.staff}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary">Location</span>
              <span className="text-on-surface font-medium">{detailTask.location}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary">Date &amp; Time</span>
              <span className="text-on-surface font-medium">{detailTask.datetime}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary">Duration</span>
              <span className="text-on-surface font-medium">{detailTask.duration}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-secondary">Status</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-md text-label-md ${detailTask.statusColor}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${detailTask.dot}`} />
                {detailTask.status}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
