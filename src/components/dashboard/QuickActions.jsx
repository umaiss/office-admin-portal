import React from "react";
import { useNavigate } from "react-router-dom";

export default function QuickActions({ onAddExpense, onUploadReceipt, systemStatus = "Checking API…" }) {
  const navigate = useNavigate();

  const actions = [
    {
      icon: "add_shopping_cart",
      title: "Add Expense",
      description: "Record a new outgoing payment.",
      onClick: onAddExpense,
    },
    {
      icon: "upload_file",
      title: "Upload Receipt",
      description: "Scan or upload transaction proof.",
      onClick: onUploadReceipt,
    },
    {
      icon: "summarize",
      title: "Generate Report",
      description: "Export daily or weekly summaries.",
      onClick: () => navigate("/reports"),
    },
  ];

  return (
    <div className="lg:col-span-1 flex flex-col gap-stack-md">
      <h2 className="font-headline-md text-headline-md text-on-surface mb-2">
        Quick Actions
      </h2>

      {actions.map((action) => (
        <button
          key={action.title}
          onClick={action.onClick}
          className="flex items-center p-stack-md bg-surface-container-lowest border border-outline-variant rounded-xl shadow-[0_4px_6px_-2px_rgba(0,0,0,0.02)] hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.05)] hover:border-primary transition-all group text-left"
        >
          <div className="w-12 h-12 rounded-lg bg-surface flex items-center justify-center mr-4 group-hover:bg-primary-container/10 transition-colors">
            <span className="material-symbols-outlined text-primary text-2xl">
              {action.icon}
            </span>
          </div>
          <div className="flex-1">
            <h3 className="font-body-lg text-body-lg font-medium text-on-surface group-hover:text-primary transition-colors">
              {action.title}
            </h3>
            <p className="font-label-md text-label-md text-secondary mt-1">
              {action.description}
            </p>
          </div>
          <span className="material-symbols-outlined text-secondary group-hover:text-primary transition-colors">
            chevron_right
          </span>
        </button>
      ))}

      {/* Decorative Element */}
      <div className="flex-1 rounded-xl bg-surface-container-low border border-outline-variant relative overflow-hidden min-h-[120px] mt-4 flex flex-col justify-end p-4">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent" />
        <div className="relative z-10 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="font-label-md text-label-md text-secondary">
            {systemStatus}
          </span>
        </div>
      </div>
    </div>
  );
}
