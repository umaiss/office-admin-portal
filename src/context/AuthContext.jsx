import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch, clearTokens, getAccessToken, hasSession, setTokens } from "../services/apiClient.js";

const AuthContext = createContext(null);
const STORAGE_KEY = "officeos_auth_user";

// Deterministic placeholder avatar so the top bar/avatar menu always has
// something to show — the real API doesn't return a photo URL.
const DEFAULT_AVATAR =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCXZGzP56-yuPEmh3Hu_2lYSJdjt1Fib6BGG4TvYFMbBpfvtY2K23wY6wlBbMhg5EsTlfxCas0_Cv5KDY8TsiPW1xgJTxk4vpE1Jo_zBqvidlK_tkYjxo1EZ_2VN-nRc-1q8WsbtdecBwIVDw1S66O8dBhH0IFhV1325H8P0NVt-KqSheJz__gc_H8gGSmzaICvv4u0w6_OtCLFq1-OUf9pC5V6n1ung3Gk1Xf9UvPZzPmzHzkKvK9d";

export function AuthProvider({ children }) {
  // If a token survived a page refresh, trust it optimistically — a
  // request that 401s later will bounce the user back to /login anyway
  // (see apiFetch's AUTH_EXPIRED handling).
  const [user, setUser] = useState(() => {
    if (!hasSession()) return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  // Real login against POST /api/v1/auth/login. Throws on bad credentials
  // (401) so the Login page can show the server's error message.
  async function login(email, password) {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    const account = {
      ...data.user,
      avatar: DEFAULT_AVATAR,
    };
    setUser(account);
    return account;
  }

  async function logout() {
    try {
      // Best-effort — revoke the refresh token server-side. Fine if it
      // fails (token already expired, network hiccup, etc.).
      await apiFetch("/auth/logout", { method: "POST", body: { refreshToken: localStorage.getItem("officeos_refresh_token") } });
    } catch {
      // ignore
    }
    clearTokens();
    setUser(null);
  }

  // NEW — POST /api/v1/auth/logout-all: same as logout() but revokes every
  // refresh token for the account, ending every session on every device
  // instead of just this one.
  async function logoutAll() {
    try {
      await apiFetch("/auth/logout-all", { method: "POST" });
    } catch {
      // ignore — best-effort, still clear the local session below
    }
    clearTokens();
    setUser(null);
  }

  // Called by apiFetch (via a window event) when a refresh attempt fails,
  // so any screen mid-request gets redirected instead of silently 401ing.
  useEffect(() => {
    function handleAuthExpired() {
      setUser(null);
    }
    window.addEventListener("officeos:auth-expired", handleAuthExpired);
    return () => window.removeEventListener("officeos:auth-expired", handleAuthExpired);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user && !!getAccessToken(), login, logout, logoutAll }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
