import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import Dropdown from "../common/Dropdown.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

const notifications = [
  {
    icon: "payments",
    text: "Bilal Khan submitted a new fuel expense of Rs. 4,200.",
    time: "5 min ago",
  },
  {
    icon: "task_alt",
    text: "Ahmed Ali completed \"Deliver documents to Floor 3\".",
    time: "1 hour ago",
  },
  {
    icon: "account_balance_wallet",
    text: "Petty cash balance dropped below Rs. 90,000.",
    time: "3 hours ago",
  },
];

/**
 * Generic top bar shared by every page.
 *
 * Props:
 * - breadcrumb: array of strings, e.g. ["Admin", "Office Boys"] (last item = current page)
 * - tabs: optional array of { label, to, end, current } rendered as an uppercase underline tab strip
 * - actions: optional ReactNode rendered before the notification/help/avatar icons
 *            (e.g. Export / New Entry buttons)
 */
export default function TopBar({ breadcrumb = [], tabs = [], actions = null }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    showToast("You've been logged out.");
    navigate("/login", { replace: true });
  }

  return (
    <header className="flex flex-wrap justify-between items-center gap-x-6 gap-y-2 px-margin-page w-full min-h-header-height py-2 sticky top-0 z-40 border-b border-outline-variant shadow-sm bg-surface/80 backdrop-blur-md">
      {/* Left: breadcrumb + tabs */}
      <div className="flex items-center gap-6 flex-wrap min-w-0">
        <div className="flex items-center gap-2 text-secondary font-body-md text-body-md whitespace-nowrap">
          {breadcrumb.map((crumb, index) => {
            const isLast = index === breadcrumb.length - 1;
            return (
              <React.Fragment key={crumb}>
                {index > 0 && (
                  <span className="material-symbols-outlined text-sm">
                    chevron_right
                  </span>
                )}
                <span
                  className={
                    isLast
                      ? "text-on-surface font-medium"
                      : "hover:text-on-surface cursor-pointer"
                  }
                >
                  {crumb}
                </span>
              </React.Fragment>
            );
          })}
        </div>

        {tabs.length > 0 && (
          <nav className="hidden lg:flex items-center gap-6 h-full">
            {tabs.map((tab) =>
              tab.current ? (
                <span
                  key={tab.label}
                  className="h-full flex items-center py-4 border-b-2 border-primary text-primary font-label-md text-label-md uppercase font-semibold"
                >
                  {tab.label}
                </span>
              ) : (
                <NavLink
                  key={tab.label}
                  to={tab.to}
                  end={tab.end}
                  className={({ isActive }) =>
                    isActive
                      ? "h-full flex items-center py-4 border-b-2 border-primary text-primary font-label-md text-label-md uppercase font-semibold transition-colors"
                      : "h-full flex items-center py-4 border-b-2 border-transparent text-secondary hover:text-on-surface font-label-md text-label-md uppercase transition-colors"
                  }
                >
                  {tab.label}
                </NavLink>
              )
            )}
          </nav>
        )}
      </div>

      {/* Right: page actions + notification/help/avatar */}
      <div className="flex items-center gap-3">
        {actions}
        <div className="flex items-center gap-1">
          {/* Notifications */}
          <Dropdown
            trigger={
              <button className="relative p-2 rounded-full text-secondary hover:bg-surface-container-high transition-colors">
                <span className="material-symbols-outlined">
                  notifications
                </span>
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary border border-surface" />
              </button>
            }
          >
            <div className="p-4 border-b border-outline-variant font-label-md text-label-md font-semibold text-on-surface">
              Notifications
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-outline-variant">
              {notifications.map((n, i) => (
                <div
                  key={i}
                  className="flex gap-3 p-4 hover:bg-surface-container-low transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                    {n.icon}
                  </span>
                  <div>
                    <p className="font-body-md text-body-md text-on-surface leading-snug">
                      {n.text}
                    </p>
                    <p className="font-label-md text-label-md text-secondary mt-1">
                      {n.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Dropdown>

          {/* Help */}
          <Dropdown
            trigger={
              <button className="p-2 rounded-full text-secondary hover:bg-surface-container-high transition-colors">
                <span className="material-symbols-outlined">
                  help_outline
                </span>
              </button>
            }
            width="w-64"
          >
            <div className="p-2">
              <button
                onClick={() => showToast("Opening documentation...")}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-container-low text-on-surface font-body-md text-body-md transition-colors"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">
                  menu_book
                </span>
                Documentation
              </button>
              <button
                onClick={() => showToast("Opening keyboard shortcuts...")}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-container-low text-on-surface font-body-md text-body-md transition-colors"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">
                  keyboard
                </span>
                Keyboard shortcuts
              </button>
              <button
                onClick={() => showToast("Support request sent — we'll be in touch shortly.")}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-container-low text-on-surface font-body-md text-body-md transition-colors"
              >
                <span className="material-symbols-outlined text-[18px] text-secondary">
                  support_agent
                </span>
                Contact support
              </button>
            </div>
          </Dropdown>
        </div>

        {/* Avatar / account menu */}
        <Dropdown
          width="w-60"
          trigger={
            <div className="w-8 h-8 rounded-full bg-surface-container-highest overflow-hidden border border-outline-variant cursor-pointer ml-1 shrink-0">
              <img
                alt="User Profile"
                className="w-full h-full object-cover"
                src={
                  user?.avatar ||
                  "https://lh3.googleusercontent.com/aida-public/AB6AXuCXZGzP56-yuPEmh3Hu_2lYSJdjt1Fib6BGG4TvYFMbBpfvtY2K23wY6wlBbMhg5EsTlfxCas0_Cv5KDY8TsiPW1xgJTxk4vpE1Jo_zBqvidlK_tkYjxo1EZ_2VN-nRc-1q8WsbtdecBwIVDw1S66O8dBhH0IFhV1325H8P0NVt-KqSheJz__gc_H8gGSmzaICvv4u0w6_OtCLFq1-OUf9pC5V6n1ung3Gk1Xf9UvPZzPmzHzkKvK9d"
                }
              />
            </div>
          }
        >
          <div className="p-4 border-b border-outline-variant">
            <p className="font-body-md text-body-md font-semibold text-on-surface truncate">
              {user?.name || "Enterprise Admin"}
            </p>
            <p className="font-label-md text-label-md text-secondary truncate">
              {user?.email || "admin@officeos.com"}
            </p>
          </div>
          <div className="p-2">
            <NavLink
              to="/settings"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-container-low text-on-surface font-body-md text-body-md transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-secondary">
                settings
              </span>
              Settings
            </NavLink>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-error-container text-error font-body-md text-body-md transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">
                logout
              </span>
              Logout
            </button>
          </div>
        </Dropdown>
      </div>
    </header>
  );
}
