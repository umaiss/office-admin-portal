/**
 * Turns an array of row objects into a CSV file and triggers a browser
 * download. Used by every "Export" button across the app so they do
 * something real instead of being decorative.
 *
 * @param {string} filename - e.g. "petty-cash-ledger.csv"
 * @param {{key: string, label: string}[]} columns
 * @param {object[]} rows
 */
export function downloadCsv(filename, columns, rows) {
  const escape = (value) => {
    const str = String(value ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = columns.map((c) => escape(c.label)).join(",");
  const body = rows
    .map((row) => columns.map((c) => escape(row[c.key])).join(","))
    .join("\n");
  const csvContent = `${header}\n${body}`;

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
