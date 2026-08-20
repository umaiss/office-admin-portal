import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

const navLinks = [
  { icon: "dashboard", label: "Dashboard", to: "/" },
  { icon: "groups", label: "Office Boys", to: "/office-boys" },
  { icon: "payments", label: "Petty Cash", to: "/petty-cash" },
  { icon: "military_tech", label: "Employees", to: "/employees" },
  { icon: "analytics", label: "Reports", to: "/reports" },
  { icon: "settings", label: "Settings", to: "/settings" },
];

/**
 * App-wide sidebar. Active link highlighting is automatic based on the
 * current route (react-router NavLink), so no props are needed.
 */
export default function Sidebar() {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    showToast("You've been logged out.");
    navigate("/login", { replace: true });
  }

  return (
    <nav className="hidden md:flex flex-col h-screen w-sidebar-width flex-shrink-0 overflow-y-auto bg-surface border-r border-outline-variant z-50">
      {/* Brand */}
      <div className="flex items-center gap-3 p-6 h-header-height border-b border-outline-variant shrink-0">
        <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center shrink-0 shadow-sm">
          <span
            className="material-symbols-outlined text-on-primary-container"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            admin_panel_settings
          </span>
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="font-headline-md text-headline-md font-bold text-primary truncate">
            OfficeOS
          </span>
          <span className="font-label-md text-label-md text-secondary truncate">
            Enterprise Admin
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-1">
        {navLinks.map((link) => (
          <NavLink
            key={link.label}
            to={link.to}
            end={link.to === "/"}
            className={({ isActive }) =>
              isActive
                ? "flex items-center gap-3 px-4 py-3 rounded-lg bg-on-primary-container/5 text-primary border-l-4 border-primary font-semibold cursor-pointer active:scale-95 transition-transform font-body-md text-body-md"
                : "flex items-center gap-3 px-4 py-3 rounded-lg text-secondary hover:text-on-surface hover:bg-surface-container-low transition-colors duration-200 cursor-pointer active:scale-95 transition-transform font-body-md text-body-md"
            }
          >
            <span className="material-symbols-outlined">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </div>

      {/* Support CTA + Footer */}
      <div className="p-4 border-t border-outline-variant shrink-0 space-y-2">
        <button
          onClick={() =>
            showToast("Support request sent — we'll be in touch shortly.")
          }
          className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors font-label-md text-label-md shadow-sm"
        >
          <span className="material-symbols-outlined text-sm">
            support_agent
          </span>
          Support
        </button>
        <div className="flex items-center justify-between px-2 pt-2">
          <button
            onClick={() => showToast("Opening documentation...")}
            className="text-secondary hover:text-on-surface transition-colors"
            title="Help"
          >
            <span className="material-symbols-outlined">help</span>
          </button>
          <button
            onClick={handleLogout}
            className="text-secondary hover:text-primary transition-colors"
            title="Logout"
          >
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
