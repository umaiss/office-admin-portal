import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);
const STORAGE_KEY = "officeos_auth_user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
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

  const login = (email) => {
    setUser({
      name: "Enterprise Admin",
      email,
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCXZGzP56-yuPEmh3Hu_2lYSJdjt1Fib6BGG4TvYFMbBpfvtY2K23wY6wlBbMhg5EsTlfxCas0_Cv5KDY8TsiPW1xgJTxk4vpE1Jo_zBqvidlK_tkYjxo1EZ_2VN-nRc-1q8WsbtdecBwIVDw1S66O8dBhH0IFhV1325H8P0NVt-KqSheJz__gc_H8gGSmzaICvv4u0w6_OtCLFq1-OUf9pC5V6n1ung3Gk1Xf9UvPZzPmzHzkKvK9d",
    });
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, login, logout }}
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
