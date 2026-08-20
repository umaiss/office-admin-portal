import * as XLSX from "xlsx";

/**
 * Builds a real .xlsx file from an array of row objects and triggers a
 * download. Used by the Top Performers "Export .xlsx" button to mirror
 * GET /api/v1/employees/hours-saved/export.
 *
 * @param {string} filename - e.g. "hours-saved.xlsx"
 * @param {{key: string, label: string}[]} columns
 * @param {object[]} rows
 */
export function downloadXlsx(filename, columns, rows) {
  const data = rows.map((row) =>
    Object.fromEntries(columns.map((c) => [c.label, row[c.key]]))
  );
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Hours Saved");
  XLSX.writeFile(workbook, filename);
}
