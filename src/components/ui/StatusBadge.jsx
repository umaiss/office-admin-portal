import React from "react";

// Central palette map so every status pill across the whole app looks consistent.
const COLOR_MAP = {
  green: "bg-[#e6f4ea] text-[#137333] border-[#ceead6]",
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  gray: "bg-gray-100 text-gray-700 border-gray-200",
  red: "bg-[#fce8e6] text-[#c5221f] border-[#fad2cf]",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
};

const DOT_MAP = {
  green: "bg-[#137333]",
  blue: "bg-blue-600",
  gray: "bg-gray-500",
  red: "bg-[#c5221f]",
  amber: "bg-amber-600",
};

// Common status -> color presets, used when a page just passes a status label.
const STATUS_PRESETS = {
  "on task": "green",
  available: "blue",
  offline: "gray",
  completed: "green",
  "in progress": "blue",
  cancelled: "gray",
  processing: "blue",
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
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-label-md text-label-md text-[10px] whitespace-nowrap ${COLOR_MAP[resolvedColor]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${DOT_MAP[resolvedColor]}`} />}
      {label}
    </span>
  );
}
