import React from "react";
import { useNavigate } from "react-router-dom";

export default function QuickActions({ onAddExpense, onUploadReceipt }) {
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
    <div className="lg:col-span-1 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
      <h2 className="font-headline-md text-headline-md text-on-surface px-6 py-4 border-b border-outline-variant">
        Quick Actions
      </h2>
      <div className="divide-y divide-outline-variant">
        {actions.map((action) => (
          <button
            key={action.title}
            onClick={action.onClick}
            className="w-full flex items-center px-6 py-3.5 hover:bg-surface-container-low transition-colors duration-150 group text-left"
          >
            <div className="w-9 h-9 rounded-full bg-primary-container/10 flex items-center justify-center mr-3.5 shrink-0">
              <span className="material-symbols-outlined text-primary text-[18px]">
                {action.icon}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-body-md text-body-md font-medium text-on-surface truncate">
                {action.title}
              </h3>
              <p className="text-xs text-secondary mt-0.5 truncate">
                {action.description}
              </p>
            </div>
            <span className="material-symbols-outlined text-secondary group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-150 text-[18px] shrink-0">
              chevron_right
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
