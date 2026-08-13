import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already logged in? Skip straight past the login screen.
  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || "/";
    return <Navigate to={redirectTo} replace />;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    setSubmitting(true);
    // No backend exists yet — this simulates a real auth call so the
    // loading/disabled state has somewhere to go once one is wired up.
    setTimeout(() => {
      login(email);
      setSubmitting(false);
      const redirectTo = location.state?.from?.pathname || "/";
      navigate(redirectTo, { replace: true });
    }, 500);
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-xl bg-primary-container flex items-center justify-center shadow-sm mb-4">
            <span
              className="material-symbols-outlined text-on-primary-container text-3xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              admin_panel_settings
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-primary">
            OfficeOS
          </h1>
          <p className="font-body-md text-body-md text-secondary mt-1">
            Sign in to your admin panel
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6 space-y-4"
        >
          {error && (
            <div className="flex items-center gap-2 bg-error-container text-on-error-container px-3 py-2 rounded-lg font-label-md text-label-md">
              <span className="material-symbols-outlined text-[18px]">
                error
              </span>
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="font-label-md text-label-md text-on-surface-variant font-medium">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@officeos.com"
              className="w-full h-11 px-3 border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 font-body-md text-body-md"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label className="font-label-md text-label-md text-on-surface-variant font-medium">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 px-3 border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 font-body-md text-body-md"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="text-primary focus:ring-primary rounded"
              />
              <span className="font-label-md text-label-md text-secondary">
                Remember me
              </span>
            </label>
            <a
              href="#"
              className="font-label-md text-label-md text-primary hover:underline"
            >
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-lg bg-primary-container text-on-primary font-label-md text-label-md uppercase hover:bg-primary transition-colors shadow-sm disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <span className="material-symbols-outlined text-[18px] animate-spin">
                  progress_activity
                </span>
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>

          <p className="text-center font-label-md text-label-md text-secondary">
            Any email + a password of 4+ characters will work — this is a
            demo panel with no backend yet.
          </p>
        </form>
      </div>
    </div>
  );
}
