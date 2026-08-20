import React, { useEffect, useMemo, useState } from "react";
import Avatar from "../../components/ui/Avatar.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import Dropdown from "../../components/common/Dropdown.jsx";
import Modal from "../../components/common/Modal.jsx";
import EmployeeFormModal from "../../components/employees/EmployeeFormModal.jsx";
import EmployeeStatsModal from "../../components/employees/EmployeeStatsModal.jsx";
import { downloadCsv } from "../../utils/exportCsv.js";
import { useToast } from "../../context/ToastContext.jsx";
import {
  activateEmployee,
  createEmployee,
  deactivateEmployee,
  deleteEmployee,
  getEmployeeStats,
  getHoursSaved,
  listEmployees,
  seedMockAnalytics,
  updateEmployee,
} from "../../services/employeesApi.js";

const ROWS_PER_PAGE = 6;
const MAX_ACTIVE = 10; // server rejects an 11th active employee with 409

const CSV_COLUMNS = [
  { key: "id", label: "Employee ID" },
  { key: "name", label: "Name" },
  { key: "department", label: "Department" },
  { key: "status", label: "Status" },
];

export default function EmployeesManagement() {
  const { showToast } = useToast();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalHoursSaved, setTotalHoursSaved] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [formModal, setFormModal] = useState(null); // { mode: "create" } | { mode: "edit", employee }
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [statsModal, setStatsModal] = useState(null); // { loading, stats }

  async function refresh({ search: searchArg = search, status: statusArg = statusFilter } = {}) {
    setLoading(true);
    try {
      const { items } = await listEmployees({ search: searchArg, status: statusArg, pageSize: 100 });
      setEmployees(items);
      seedMockAnalytics(items); // keep the mock analytics preview in sync with the real roster

      // Best-effort — the hours-saved KPI comes from a separate endpoint.
      try {
        const { items: ranked, totals } = await getHoursSaved({});
        const total = totals?.hoursSaved ?? ranked.reduce((sum, e) => sum + (e.hoursSaved || 0), 0);
        setTotalHoursSaved(total);
      } catch {
        setTotalHoursSaved(null);
      }
    } catch (err) {
      showToast(err.message || "Couldn't load employees.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced re-fetch when search/status filters change — search and
  // isActive are real server-side query params on GET /employees.
  useEffect(() => {
    const handle = setTimeout(() => {
      setPage(1);
      refresh({ search, status: statusFilter });
    }, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(employees.length / ROWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = employees.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  );

  const kpis = useMemo(() => {
    const active = employees.filter((e) => e.isActive);
    return {
      total: employees.length,
      active: active.length,
      remaining: Math.max(0, MAX_ACTIVE - active.length),
    };
  }, [employees]);

  function handleExport() {
    downloadCsv("employees.csv", CSV_COLUMNS, employees);
    showToast(`Exported ${employees.length} employee${employees.length === 1 ? "" : "s"} to CSV.`);
  }

  async function handleFormSubmit(values) {
    setSubmitting(true);
    try {
      if (formModal.mode === "edit") {
        await updateEmployee(formModal.employee.id, values);
        showToast("Employee updated.");
      } else {
        await createEmployee(values);
        showToast("Employee created.");
      }
      setFormModal(null);
      await refresh();
    } catch (err) {
      showToast(err.message || "Something went wrong.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteEmployee(deleteTarget.id);
      showToast(`${deleteTarget.name} was removed.`);
      setDeleteTarget(null);
      await refresh();
    } catch (err) {
      showToast(err.message || "Something went wrong.", "error");
    }
  }

  async function handleToggleStatus(employee) {
    try {
      if (employee.isActive) {
        await deactivateEmployee(employee.id);
        showToast(`${employee.name} deactivated.`);
      } else {
        await activateEmployee(employee.id);
        showToast(`${employee.name} activated.`);
      }
      await refresh();
    } catch (err) {
      showToast(err.message || "Something went wrong.", "error");
    }
  }

  async function handleViewStats(employee) {
    setStatsModal({ loading: true, stats: null, employee });
    try {
      const stats = await getEmployeeStats(employee.id);
      setStatsModal({ loading: false, stats, employee });
    } catch (err) {
      setStatsModal(null);
      showToast(err.message || "Couldn't load stats.", "error");
    }
  }

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="font-display-lg text-display-lg text-on-surface">
            Employee Management
          </h1>
          <p className="font-body-md text-body-md text-secondary mt-1">
            Manage the Top 10 roster — up to {MAX_ACTIVE} employees can be active at once.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            className="h-10 px-4 border border-outline-variant text-on-surface rounded-lg font-label-md text-label-md hover:bg-surface-container-highest/50 transition-all"
          >
            Export
          </button>
          <button
            onClick={() => setFormModal({ mode: "create" })}
            disabled={kpis.remaining === 0}
            title={kpis.remaining === 0 ? "10 employees are already active — deactivate one first." : ""}
            className="h-10 px-4 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md hover:bg-primary transition-all shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            New Employee
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
          <span className="font-label-md text-label-md text-secondary">Total Employees</span>
          <div className="font-headline-lg text-headline-lg text-on-surface mt-2">{kpis.total}</div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
          <span className="font-label-md text-label-md text-secondary">Active</span>
          <div className="font-headline-lg text-headline-lg text-on-surface mt-2">{kpis.active} / {MAX_ACTIVE}</div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
          <span className="font-label-md text-label-md text-secondary">Slots Remaining</span>
          <div className="font-headline-lg text-headline-lg text-on-surface mt-2">{kpis.remaining}</div>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm border-l-4 border-l-primary">
          <span className="font-label-md text-label-md text-secondary">Total Hours Saved</span>
          <div className="font-headline-lg text-headline-lg text-on-surface mt-2">
            {totalHoursSaved === null ? "—" : `${totalHoursSaved} hrs`}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-outline-variant bg-surface-bright flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[220px] relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-[20px]">
              search
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or department..."
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-outline-variant bg-surface-container-lowest focus:border-primary-container focus:ring-1 focus:ring-primary-container/20 font-body-md text-body-md transition-shadow"
              type="text"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-bright border-b border-outline-variant font-label-md text-label-md text-secondary">
              <tr>
                <th className="py-3 px-6 font-medium">Employee</th>
                <th className="py-3 px-6 font-medium">Department</th>
                <th className="py-3 px-6 font-medium">Status</th>
                <th className="py-3 px-6 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="font-body-md text-body-md divide-y divide-outline-variant/50">
              {loading && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-secondary">
                    Loading employees...
                  </td>
                </tr>
              )}
              {!loading && pageRows.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-secondary">
                    No employees match your search/filters.
                  </td>
                </tr>
              )}
              {!loading &&
                pageRows.map((employee) => (
                  <tr key={employee.id} className="hover:bg-surface-container-low/30 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <Avatar initials={employee.initials} />
                        <div>
                          <p className="font-medium text-on-surface">{employee.name}</p>
                          <p className="text-[10px] text-secondary">{employee.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-secondary">{employee.department || "—"}</td>
                    <td className="py-4 px-6">
                      <StatusBadge label={employee.isActive ? "Approved" : "Cancelled"} color={employee.isActive ? "green" : "gray"} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Dropdown
                        align="right"
                        width="w-52"
                        trigger={
                          <button className="p-2 rounded-full text-secondary hover:bg-surface-container-high transition-colors">
                            <span className="material-symbols-outlined text-[20px]">more_vert</span>
                          </button>
                        }
                      >
                        <div className="p-2">
                          <button
                            onClick={() => handleViewStats(employee)}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-container-low text-on-surface font-body-md text-body-md transition-colors"
                          >
                            <span className="material-symbols-outlined text-[18px] text-secondary">insights</span>
                            View Stats
                          </button>
                          <button
                            onClick={() => setFormModal({ mode: "edit", employee })}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-container-low text-on-surface font-body-md text-body-md transition-colors"
                          >
                            <span className="material-symbols-outlined text-[18px] text-secondary">edit</span>
                            Edit
                          </button>
                          <button
                            onClick={() => handleToggleStatus(employee)}
                            disabled={!employee.isActive && kpis.remaining === 0}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-container-low text-on-surface font-body-md text-body-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <span className="material-symbols-outlined text-[18px] text-secondary">
                              {employee.isActive ? "toggle_off" : "toggle_on"}
                            </span>
                            {employee.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            onClick={() => setDeleteTarget(employee)}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-error-container text-error font-body-md text-body-md transition-colors"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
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
            {" "}to {(currentPage - 1) * ROWS_PER_PAGE + pageRows.length} of {employees.length} employees
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 rounded text-secondary hover:bg-surface-container-high transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded font-label-md text-label-md flex items-center justify-center transition-colors ${
                  p === currentPage ? "bg-primary-container text-on-primary" : "text-secondary hover:bg-surface-container-high"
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
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      <EmployeeFormModal
        open={!!formModal}
        employee={formModal?.mode === "edit" ? formModal.employee : null}
        submitting={submitting}
        onClose={() => setFormModal(null)}
        onSubmit={handleFormSubmit}
      />

      <EmployeeStatsModal
        open={!!statsModal}
        loading={!!statsModal?.loading}
        stats={statsModal?.stats}
        employee={statsModal?.employee}
        onClose={() => setStatsModal(null)}
      />

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Employee"
        subtitle={deleteTarget ? `This will permanently remove ${deleteTarget.name}.` : ""}
        footer={
          <>
            <button
              onClick={() => setDeleteTarget(null)}
              className="flex-1 h-10 rounded-lg font-label-md text-label-md border border-outline-variant hover:bg-surface-container-low transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDelete}
              className="flex-1 h-10 rounded-lg font-label-md text-label-md text-on-error bg-error hover:opacity-90 transition-colors"
            >
              Delete
            </button>
          </>
        }
      >
        <p className="font-body-md text-body-md text-secondary">
          Are you sure you want to delete this employee? Employees with linked tasks can't be
          deleted — deactivate them instead.
        </p>
      </Modal>
    </>
  );
}
