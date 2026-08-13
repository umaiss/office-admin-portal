import React from "react";
import { Link } from "react-router-dom";

/**
 * Slide-in detail drawer used on the Office Boys > Management page.
 * Opens when a staff card is clicked; shows a quick financial snapshot
 * and today's task history without leaving the page.
 */
export default function StaffDrawer({ staff, open, onClose }) {
  if (!staff) return null;

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-on-surface/20 backdrop-blur-sm z-50 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-[400px] max-w-[90vw] bg-surface-container-lowest shadow-2xl z-50 transform transition-transform duration-300 ease-in-out border-l border-outline-variant flex flex-col ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-bright shrink-0">
          <div className="flex items-center gap-3">
            {staff.photo ? (
              <img
                src={staff.photo}
                alt={staff.name}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-secondary font-bold">
                {staff.initials}
              </div>
            )}
            <div>
              <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
                {staff.name}
              </h2>
              <p className="font-body-md text-body-md text-secondary text-xs">
                {staff.id} • {staff.status}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-container-high text-secondary transition-colors"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Financial Summary */}
          <div>
            <h4 className="font-label-md text-label-md text-secondary uppercase tracking-wider mb-3">
              Financial Summary (Today)
            </h4>
            <div className="bg-surface rounded-xl border border-outline-variant p-4 space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-body-md text-body-md text-secondary flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">
                    account_balance_wallet
                  </span>{" "}
                  Total Owed
                </span>
                <span className="font-mono-sm text-mono-sm text-primary font-bold text-lg">
                  {staff.totalOwed}
                </span>
              </div>
              <div className="h-px w-full bg-outline-variant/50" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-label-md text-label-md text-secondary mb-1">
                    Distance Travelled
                  </p>
                  <p className="font-mono-sm text-mono-sm text-on-surface font-semibold text-base">
                    {staff.distance}
                  </p>
                </div>
                <div>
                  <p className="font-label-md text-label-md text-secondary mb-1">
                    Rate
                  </p>
                  <p className="font-mono-sm text-mono-sm text-on-surface font-semibold text-base">
                    {staff.rate}
                  </p>
                </div>
              </div>
              <div className="bg-primary-container/10 p-3 rounded-lg flex justify-between items-center border border-primary-container/20">
                <span className="font-body-md text-body-md text-on-surface font-medium">
                  Mileage Reimb.
                </span>
                <span className="font-mono-sm text-mono-sm text-on-surface font-semibold">
                  {staff.mileageReimb}
                </span>
              </div>
            </div>
            <Link
              to={`/office-boys/staff/${staff.slug}`}
              className="w-full mt-3 py-2 bg-white border border-outline-variant text-on-surface rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-colors shadow-sm flex justify-center items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">
                receipt_long
              </span>
              View Full Profile
            </Link>
          </div>

          {/* Task History */}
          <div>
            <h4 className="font-label-md text-label-md text-secondary uppercase tracking-wider mb-3">
              Task History (Today)
            </h4>
            <div className="border border-outline-variant rounded-xl overflow-hidden bg-white">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-bright border-b border-outline-variant font-label-md text-label-md text-secondary">
                  <tr>
                    <th className="py-2 px-3 font-medium">Time</th>
                    <th className="py-2 px-3 font-medium">Task</th>
                    <th className="py-2 px-3 font-medium text-right">Amt</th>
                  </tr>
                </thead>
                <tbody className="font-body-md text-body-md divide-y divide-outline-variant/50">
                  {staff.taskHistory.map((task, i) => (
                    <tr
                      key={i}
                      className={`hover:bg-surface-container-lowest/50 transition-colors ${
                        task.highlight
                          ? "bg-surface-container-low/30 border-l-2 border-primary"
                          : ""
                      }`}
                    >
                      <td
                        className={`py-3 px-3 text-xs ${
                          task.highlight
                            ? "text-primary font-medium"
                            : "text-secondary"
                        }`}
                      >
                        {task.time}
                      </td>
                      <td
                        className={`py-3 px-3 text-on-surface ${
                          task.highlight ? "font-medium" : ""
                        }`}
                      >
                        {task.title}
                      </td>
                      <td
                        className={`py-3 px-3 font-mono-sm text-mono-sm text-right ${
                          task.highlight ? "font-medium" : ""
                        }`}
                      >
                        {task.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
