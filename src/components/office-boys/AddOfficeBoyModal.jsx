import React, { useEffect, useState } from "react";
import Modal from "../common/Modal.jsx";
import { api } from "../../lib/api.js";

const emptyForm = { name: "", email: "", password: "", phone: "" };

/**
 * Add / edit office boy account. Same fields + endpoints as the old
 * Management.jsx page (CreateUserDto / UpdateUserDto), now reachable as an
 * inline action from the unified workspace instead of a whole tab.
 */
export default function AddOfficeBoyModal({ open, onClose, editing, onSaved }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(
        editing
          ? { name: editing.name || "", email: editing.email || "", password: "", phone: editing.phone || "" }
          : emptyForm
      );
      setError("");
    }
  }, [open, editing]);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() };
      if (!body.name) throw new Error("Full name is required.");
      if (editing) {
        await api.updateUser(editing.id, body);
      } else {
        if (!body.email || !form.password.trim()) {
          throw new Error("Email and password are required when creating an office boy.");
        }
        await api.createUser({ ...body, password: form.password.trim(), role: "OFFICE_BOY" });
      }
      onSaved?.(editing ? "Office boy account updated." : "Office boy account created.");
      onClose();
    } catch (err) {
      setError(err.message || "Unable to save office boy account.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? `Edit ${editing.name}` : "Add Office Boy"}
      subtitle="Fields follow the backend CreateUserDto / UpdateUserDto contracts."
      width="max-w-lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md font-medium hover:bg-surface-container-low hover:border-outline active:scale-[0.99] transition-all duration-150"
          >
            Cancel
          </button>
          <button
            form="office-boy-form"
            type="submit"
            disabled={saving}
            className="flex-1 h-11 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150 disabled:opacity-60 disabled:shadow-none"
          >
            {saving ? "Saving…" : editing ? "Save changes" : "Add office boy"}
          </button>
        </>
      }
    >
      <form id="office-boy-form" onSubmit={save} autoComplete="off" className="space-y-4">
        {/* Decoy fields to absorb Chrome's saved-login autofill suggestion for this origin. */}
        <input type="text" name="username" autoComplete="username" style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} tabIndex={-1} aria-hidden="true" />
        <input type="password" name="password" autoComplete="new-password" style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} tabIndex={-1} aria-hidden="true" />

        {error && <div className="rounded-lg bg-error-container text-on-error-container px-3 py-2 text-sm">{error}</div>}

        <label className="block space-y-1">
          <span className="text-sm font-medium text-on-surface">Full name *</span>
          <input
            required
            autoComplete="off"
            name="office-boy-full-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Bilal Ahmed"
            className="h-11 w-full px-3 rounded-lg border border-outline-variant bg-background"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium text-on-surface">Email {editing ? "" : "*"}</span>
          <input
            type="email"
            required={!editing}
            disabled={!!editing}
            autoComplete="off"
            name="office-boy-email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="bilal@obtrack.local"
            className="h-11 w-full px-3 rounded-lg border border-outline-variant bg-background disabled:opacity-60"
          />
        </label>
        {!editing && (
          <label className="block space-y-1">
            <span className="text-sm font-medium text-on-surface">Password *</span>
            <input
              type="password"
              required
              autoComplete="new-password"
              name="office-boy-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Password123!"
              className="h-11 w-full px-3 rounded-lg border border-outline-variant bg-background"
            />
          </label>
        )}
        <label className="block space-y-1">
          <span className="text-sm font-medium text-on-surface">Phone</span>
          <input
            autoComplete="off"
            name="office-boy-phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+923001234567"
            className="h-11 w-full px-3 rounded-lg border border-outline-variant bg-background"
          />
        </label>
      </form>
    </Modal>
  );
}
