import React, { useEffect, useState } from "react";
import Modal from "../common/Modal.jsx";
import { DEPARTMENTS } from "../../services/employeesApi.js";

const EMPTY = { name: "", department: "" };

/**
 * Create/Edit modal for an employee.
 * - employee = null  -> "New Employee" (maps to POST /api/v1/employees)
 * - employee = {...} -> "Edit Employee" (maps to PATCH /api/v1/employees/{id})
 *
 * The real API only accepts `name` (required) and a free-text
 * `department` (optional) — no email or job title field exists on the
 * employee model, and at most 10 employees may be active at once (the
 * server returns 409 if you try to add an 11th).
 */
export default function EmployeeFormModal({ open, employee, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const isEdit = !!employee;

  useEffect(() => {
    if (open) {
      setForm(
        employee
          ? { name: employee.name, department: employee.department || "" }
          : EMPTY
      );
      setErrors({});
    }
  }, [open, employee]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Name is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ name: form.name.trim(), department: form.department.trim() });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Employee" : "New Employee"}
      subtitle={isEdit ? `Editing ${employee?.id}` : "At most 10 employees can be active at once."}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-10 rounded-lg font-label-md text-label-md border border-outline-variant hover:bg-surface-container-low transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="employee-form"
            disabled={submitting}
            className="flex-1 h-10 rounded-lg font-label-md text-label-md text-on-primary bg-primary-container hover:bg-primary-hover transition-colors disabled:opacity-60"
          >
            {submitting ? "Saving..." : isEdit ? "Save Changes" : "Create Employee"}
          </button>
        </>
      }
    >
      <form id="employee-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="font-label-md text-label-md text-on-surface-variant font-medium">
            Full Name
          </label>
          <input
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="e.g. Ahmed Raza"
            className="w-full h-10 px-3 border border-outline-variant rounded-lg focus:outline-none focus:border-primary font-body-md text-body-md"
            autoFocus
          />
          {errors.name && <p className="text-error font-label-md text-label-md">{errors.name}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="font-label-md text-label-md text-on-surface-variant font-medium">
            Department <span className="text-secondary font-normal normal-case">(optional)</span>
          </label>
          <input
            value={form.department}
            onChange={(e) => update("department", e.target.value)}
            placeholder="e.g. Maintenance Dept"
            list="department-suggestions"
            className="w-full h-10 px-3 border border-outline-variant rounded-lg focus:outline-none focus:border-primary font-body-md text-body-md"
          />
          <datalist id="department-suggestions">
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
        </div>
      </form>
    </Modal>
  );
}
