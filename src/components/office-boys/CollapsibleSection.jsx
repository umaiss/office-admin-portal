import React, { useState } from "react";

/**
 * A single expandable content block inside the staff detail drawer.
 * Keeps everything about one office boy on one scrollable surface instead
 * of forcing tab navigation between separate pages.
 */
export default function CollapsibleSection({ icon, title, subtitle, defaultOpen = false, badge, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-surface-container-low transition-colors duration-150 text-left"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="material-symbols-outlined text-primary text-[20px] shrink-0">{icon}</span>
          <div className="min-w-0">
            <p className="font-headline-md text-headline-md text-[15px] text-on-surface truncate">{title}</p>
            {subtitle && <p className="text-xs text-secondary truncate">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {badge}
          <span
            className={`material-symbols-outlined text-secondary transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          >
            expand_more
          </span>
        </div>
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-200 ease-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-4 pb-4 pt-1 border-t border-outline-variant">{children}</div>
        </div>
      </div>
    </div>
  );
}
