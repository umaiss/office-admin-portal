import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import TopBar from "../components/layout/TopBar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function Settings() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || "Enterprise Admin");
  const [notifEnabled, setNotifEnabled] = useState(true);

  function handleSave(e) {
    e.preventDefault();
    showToast("Settings saved.");
  }

  function handleLogout() {
    logout();
    showToast("You've been logged out.");
    navigate("/login", { replace: true });
  }

  return (
    <>
      <TopBar breadcrumb={["Admin", "Settings"]} />
      <main className="flex-1 overflow-y-auto p-margin-page bg-background">
        <div className="max-w-container-max mx-auto space-y-stack-lg">
          <div>
            <h1 className="font-display-lg text-display-lg text-on-surface">
              Settings
            </h1>
            <p className="font-body-md text-body-md text-secondary mt-1">
              Manage your account and workspace preferences.
            </p>
          </div>

          <form
            onSubmit={handleSave}
            className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6 max-w-lg space-y-5"
          >
            <div className="flex items-center gap-4 pb-4 border-b border-outline-variant">
              <img
                src={user?.avatar}
                alt={name}
                className="w-14 h-14 rounded-full object-cover border border-outline-variant"
              />
              <div>
                <p className="font-body-md text-body-md font-semibold text-on-surface">
                  {name}
                </p>
                <p className="font-label-md text-label-md text-secondary">
                  {user?.email}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-label-md text-label-md text-on-surface-variant font-medium">
                Display Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 font-body-md text-body-md"
              />
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <p className="font-body-md text-body-md text-on-surface font-medium">
                  Email Notifications
                </p>
                <p className="font-label-md text-label-md text-secondary">
                  Get notified about new expenses and tasks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNotifEnabled((v) => !v)}
                className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                  notifEnabled ? "bg-primary-container" : "bg-surface-container-high"
                }`}
              >
                <span
                  className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    notifEnabled ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 h-10 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md uppercase hover:bg-primary transition-colors shadow-sm"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 h-10 rounded-lg border border-error text-error font-label-md text-label-md uppercase hover:bg-error-container transition-colors flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">
                  logout
                </span>
                Logout
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
