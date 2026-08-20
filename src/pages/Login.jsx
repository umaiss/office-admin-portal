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
  const [rememberMe, setRememberMe] = useState(true);
  const [showRecovery, setShowRecovery] = useState(false);

  if (isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || "/";
    return <Navigate to={redirectTo} replace />;
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();
    if (!cleanEmail || !cleanPassword) {
      setError("Please enter both email and password.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (cleanPassword.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    setSubmitting(true);
    login(cleanEmail, cleanPassword, rememberMe)
      .then(() => navigate(location.state?.from?.pathname || "/", { replace: true }))
      .catch((err) => setError(err.message || "Unable to sign in."))
      .finally(() => setSubmitting(false));
  }

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#f8f8fb] px-5 py-8 flex items-center justify-center">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary-container/30 blur-3xl animate-pulse" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-tertiary-container/30 blur-3xl" style={{ animation: "loginFloat 8s ease-in-out infinite" }} />
      <div className="pointer-events-none absolute left-1/2 top-12 h-2 w-2 rounded-full bg-primary animate-ping" />

      <style>{`@keyframes loginFloat { 0%, 100% { transform: translate3d(0, 0, 0) scale(1); } 50% { transform: translate3d(-18px, -22px, 0) scale(1.08); } } @keyframes loginRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }`}</style>

      <section className="relative w-full max-w-md" style={{ animation: "loginRise .65s ease-out both" }}>
        <form onSubmit={handleSubmit} className="relative overflow-hidden rounded-3xl border border-white/80 bg-white/90 p-7 shadow-[0_24px_70px_rgba(31,35,71,0.14)] backdrop-blur-xl sm:p-9">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-primary-container to-tertiary" />
          <div className="mb-7 flex flex-col items-center text-center">
            <div className="relative mb-4">
              <div className="absolute -inset-3 rounded-[1.35rem] bg-primary-container/20 blur-md animate-pulse" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-[1.35rem] bg-gradient-to-br from-primary to-primary-container text-on-primary shadow-lg shadow-primary/25" style={{ animation: "loginFloat 5s ease-in-out infinite" }}>
                <span className="material-symbols-outlined text-[42px]" style={{ fontVariationSettings: "'FILL' 1" }}>admin_panel_settings</span>
              </div>
            </div>
            <h1 className="font-headline-lg text-headline-lg font-bold tracking-tight text-primary">OfficeOS</h1>
            <p className="mt-1 font-body-md text-body-md text-secondary">Enterprise admin workspace</p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-surface-container-low px-3 py-1.5 font-label-md text-label-md text-secondary">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Secure admin access
            </div>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl bg-error-container px-3 py-2.5 font-label-md text-label-md text-on-error-container" role="alert">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="font-label-md text-label-md font-medium text-on-surface-variant">Email</label>
              <div className="relative">
                <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[19px] text-secondary">mail</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@officeos.com" className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-lowest pl-11 pr-3 font-body-md text-body-md outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" autoFocus />
              </div>
            </div>
            <div className="space-y-2">
              <label className="font-label-md text-label-md font-medium text-on-surface-variant">Password</label>
              <div className="relative">
                <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[19px] text-secondary">lock</span>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-lowest pl-11 pr-3 font-body-md text-body-md outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" />
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="rounded text-primary focus:ring-primary" />
              <span className="font-label-md text-label-md text-secondary">Remember me</span>
            </label>
            <button type="button" onClick={() => setShowRecovery(true)} className="font-label-md text-label-md text-primary transition hover:underline">Forgot password?</button>
          </div>

          <button type="submit" disabled={submitting} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-container font-label-md text-label-md font-semibold text-on-primary shadow-lg shadow-primary/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/25 disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? <><span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>Signing in...</> : <><span>Sign in</span><span className="material-symbols-outlined text-[18px]">arrow_forward</span></>}
          </button>

          <p className="mt-5 text-center font-label-md text-label-md text-secondary">Use an active ADMIN account. Your session stays secure across browser refreshes.</p>

          {showRecovery && (
            <div className="mt-5 rounded-xl border border-outline-variant bg-surface-container-low p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-label-md text-label-md font-semibold text-on-surface">Password recovery</h2>
                  <p className="mt-1 font-label-md text-label-md text-secondary">The live Swagger contract does not currently provide a forgot-password or reset-password endpoint. No fake request is sent.</p>
                </div>
                <button type="button" onClick={() => setShowRecovery(false)} className="text-secondary hover:text-on-surface" aria-label="Close recovery message"><span className="material-symbols-outlined text-[18px]">close</span></button>
              </div>
              <p className="mt-3 font-label-md text-label-md text-on-surface-variant">Backend requirement: `POST /auth/forgot-password` to issue a one-time token, followed by `POST /auth/reset-password` with token and new password.</p>
            </div>
          )}
        </form>
        <p className="mt-5 text-center font-label-md text-label-md text-secondary/70">OfficeOS Operations Console · Protected workspace</p>
      </section>
    </main>
  );
}
