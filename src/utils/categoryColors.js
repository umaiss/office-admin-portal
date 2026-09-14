// Shared petty-cash category palette — used by the Ledger (PettyCash.jsx),
// the New Entry drawer, and both Reports pages (Monthly/Yearly) so the same
// category always reads as the same colour everywhere in the app.
//
// Deliberately avoids red/rose/pink entirely (11 categories, 11 distinct
// muted hues) so no category tag is ever confused with the OfficeOS brand
// accent, which is reserved for primary actions, the closing-balance figure,
// and the one highlighted bar in each chart.
export const CATEGORY_ICON = {
  TRANSPORT: "directions_car",
  FUEL: "local_gas_station",
  OFFICE_SUPPLIES: "inventory_2",
  COURIER: "local_shipping",
  MAINTENANCE_REPAIRS: "build",
  UTILITIES: "bolt",
  MEALS_REFRESHMENTS: "restaurant",
  PRINTING_STATIONERY: "print",
  GUEST_HOSPITALITY: "celebration",
  MISCELLANEOUS: "receipt_long",
  OTHER: "receipt_long",
};

export const CATEGORY_BADGE_STYLE = {
  TRANSPORT: "bg-sky-50 text-sky-700",
  FUEL: "bg-orange-50 text-orange-700",
  OFFICE_SUPPLIES: "bg-indigo-50 text-indigo-700",
  COURIER: "bg-violet-50 text-violet-700",
  MAINTENANCE_REPAIRS: "bg-amber-50 text-amber-700",
  UTILITIES: "bg-teal-50 text-teal-700",
  MEALS_REFRESHMENTS: "bg-emerald-50 text-emerald-700",
  PRINTING_STATIONERY: "bg-cyan-50 text-cyan-700",
  GUEST_HOSPITALITY: "bg-lime-50 text-lime-700",
  MISCELLANEOUS: "bg-slate-100 text-slate-700",
  OTHER: "bg-stone-100 text-stone-700",
};

// Same 11 hues as solid dots/legend swatches for charts (Recharts, bullet
// legends) — order matches CATEGORY_BADGE_STYLE so a category's chart dot
// and its table badge are always the same colour family.
export const CATEGORY_CHART_COLORS = {
  TRANSPORT: "#0284c7",
  FUEL: "#c2410c",
  OFFICE_SUPPLIES: "#4f46e5",
  COURIER: "#7c3aed",
  MAINTENANCE_REPAIRS: "#b45309",
  UTILITIES: "#0f766e",
  MEALS_REFRESHMENTS: "#059669",
  PRINTING_STATIONERY: "#0e7490",
  GUEST_HOSPITALITY: "#65a30d",
  MISCELLANEOUS: "#475569",
  OTHER: "#78716c",
};

// Ordered fallback list for charts that key by array index rather than a
// known category code (kept muted/neutral — no red, since red is reserved
// for the one highlighted series/bar per chart).
export const CHART_COLOR_SEQUENCE = [
  "#0284c7",
  "#0f766e",
  "#b45309",
  "#7c3aed",
  "#475569",
  "#059669",
  "#78716c",
];

export function categoryChartColor(category, index = 0) {
  return CATEGORY_CHART_COLORS[category] || CHART_COLOR_SEQUENCE[index % CHART_COLOR_SEQUENCE.length];
}
