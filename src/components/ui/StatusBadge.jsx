import React from "react";

// Central palette map so every status pill across the whole app looks
// consistent — exactly four tones per the design system: success, warning,
// neutral, and red (destructive/error only). No blue — this palette is
// deliberately tighter than a generic status-color set.
const COLOR_MAP = {
  green: "bg-[#dcfce7] text-[#15803d] border-transparent",
  gray: "bg-[#f3f4f6] text-[#4b5563] border-transparent",
  red: "bg-[#fce8ec] text-[#c81e3a] border-transparent",
  amber: "bg-[#fef3c7] text-[#92400e] border-transparent",
};

const DOT_MAP = {
  green: "bg-[#16a34a]",
  gray: "bg-[#9ca3af]",
  red: "bg-[#c81e3a]",
  amber: "bg-[#d97706]",
};

// Common status -> color presets, used when a page just passes a status
// label. "On task" / "in progress" / "processing" read as neutral (gray)
// rather than an info-blue that no longer exists in this palette.
const STATUS_PRESETS = {
  "on task": "gray",
  available: "green",
  offline: "gray",
  completed: "green",
  "in progress": "gray",
  cancelled: "gray",
  processing: "gray",
  unpaid: "gray",
  pending: "amber",
  approved: "green",
  rejected: "red",
  cleared: "green",
  reimbursed: "green",
  owed: "gray",
};

export default function StatusBadge({ label, color, dot = true, className = "" }) {
  const resolvedColor = color || STATUS_PRESETS[label?.toLowerCase()] || "gray";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border font-label-md text-[11px] font-medium leading-5 whitespace-nowrap ${COLOR_MAP[resolvedColor]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${DOT_MAP[resolvedColor]}`} />}
      {label}
    </span>
  );
}
