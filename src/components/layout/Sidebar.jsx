import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

const mainLinks = [
  { icon: "dashboard", label: "Dashboard", to: "/" },
  { icon: "groups", label: "Office Boys", to: "/office-boys" },
  { icon: "payments", label: "Petty Cash", to: "/petty-cash" },
  { icon: "military_tech", label: "Employees", to: "/employees" },
  { icon: "analytics", label: "Reports", to: "/reports" },
];
const otherLinks = [{ icon: "settings", label: "Settings", to: "/settings" }];

function NavItem({ link }) {
  return (
    <NavLink
      to={link.to}
      end={link.to === "/"}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 pl-4 pr-4 py-2.5 rounded-lg cursor-pointer active:scale-[0.98] transition-all duration-200 font-body-md text-body-md ${
          isActive
            ? "bg-primary-fixed text-primary font-semibold"
            : "text-secondary hover:text-on-surface hover:bg-surface-container-low font-medium"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {/* Small elegant accent indicator — a short inset bar, not a
              flush edge-to-edge border, so it stays subtle. */}
          <span
            className={`absolute left-0.5 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-primary transition-opacity duration-200 ${
              isActive ? "opacity-100" : "opacity-0"
            }`}
          />
          <span
            className="material-symbols-outlined text-[20px]"
            style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
          >
            {link.icon}
          </span>
          {link.label}
        </>
      )}
    </NavLink>
  );
}

/**
 * App-wide sidebar. Active link highlighting is automatic based on the
 * current route (react-router NavLink), so no props are needed.
 *
 * Active state is a solid dark pill (not a red fill/border) — red brand
 * presence lives only in the logo mark, so the nav itself stays neutral.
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
    <nav className="hidden md:flex flex-col h-screen w-sidebar-width flex-shrink-0 overflow-y-auto bg-surface-container-lowest border-r border-outline-variant z-50">
      {/* Brand */}
      <div className="flex items-center gap-3 p-6 h-header-height border-b border-outline-variant shrink-0">
        <div className="w-10 h-10 rounded-xl bg-primary-container flex items-center justify-center shrink-0">
          <span
            className="material-symbols-outlined text-on-primary-container"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            admin_panel_settings
          </span>
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="font-headline-md text-headline-md font-bold text-on-surface truncate">
            OfficeOS
          </span>
          <span className="font-label-md text-label-md text-secondary truncate">
            Enterprise Admin
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-5 px-3">
        <p className="px-4 mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Main Menu</p>
        <div className="flex flex-col gap-0.5">
          {mainLinks.map((link) => <NavItem key={link.label} link={link} />)}
        </div>

        <p className="px-4 mb-2 mt-6 text-[11px] font-semibold uppercase tracking-wider text-muted">Others</p>
        <div className="flex flex-col gap-0.5">
          {otherLinks.map((link) => <NavItem key={link.label} link={link} />)}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-outline-variant shrink-0 space-y-2">
        <div className="flex items-center justify-between px-2 pt-2">
          <button
            onClick={() => window.open("http://13.205.21.213/api/docs", "_blank", "noopener,noreferrer")}
            className="text-secondary hover:text-on-surface active:scale-95 transition-all duration-150"
            title="Swagger API documentation"
          >
            <span className="material-symbols-outlined text-[20px]">help</span>
          </button>
          <button
            onClick={handleLogout}
            className="text-secondary hover:text-primary active:scale-95 transition-all duration-150"
            title="Logout"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
