import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { fetchProfileApi } from "../api/profile";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });

  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);

  useEffect(() => {
    let alive = true;

    async function hydrate() {
      if (!token) {
        if (alive) setAuthReady(true);
        return;
      }

      try {
        const me = await fetchProfileApi();
        if (!alive) return;
        setUser(me);
      } catch (e) {
        if (!alive) return;
        setToken(null);
        setUser(null);
      } finally {
        if (alive) setAuthReady(true);
      }
    }

    setAuthReady(false);
    hydrate();

    return () => {
      alive = false;
    };
  }, [token]);

  const login = ({ token, user }) => {
    setToken(token);
    setUser(user || null);
    setAuthReady(true);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setAuthReady(true);
  };

  const value = useMemo(
    () => ({ token, user, authReady, login, logout }),
    [token, user, authReady]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
