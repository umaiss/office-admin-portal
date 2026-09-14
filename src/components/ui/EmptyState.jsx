import React from "react";

/**
 * Reusable empty state — used wherever a table/list/panel has nothing to
 * show, instead of leaving a blank white box. Keep it compact: an icon,
 * one heading, one short line, and an optional action.
 *
 * Props:
 * - icon: material symbol name
 * - title: short heading, e.g. "No ledger entries"
 * - description: one supporting sentence
 * - action: optional { label, onClick } rendered as a small button
 * - compact: tighter padding for use inside an already-boxed panel
 */
export default function EmptyState({ icon = "inbox", title, description, action, compact = false }) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${compact ? "py-8" : "py-14"} px-6`}>
      <div className="w-11 h-11 rounded-full bg-surface-container-low flex items-center justify-center mb-3">
        <span className="material-symbols-outlined text-secondary text-[22px]">{icon}</span>
      </div>
      <p className="font-body-lg text-body-lg font-medium text-on-surface">{title}</p>
      {description && <p className="font-body-md text-body-md text-secondary mt-1 max-w-sm">{description}</p>}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 h-9 px-4 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-hover hover:shadow-md active:scale-[0.99] transition-all duration-150"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
