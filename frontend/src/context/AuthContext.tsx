import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { login as apiLogin } from "../services/authApi";
import type { AuthUser, LoginPortal } from "../services/authApi";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, portal: LoginPortal) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getTokenExpiry(token: string): number {
  try {
    const encoded = token.split(".")[1];
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));

    return typeof payload.exp === "number" && Number.isFinite(payload.exp)
      ? payload.exp * 1000
      : 0;
  } catch {
    return 0;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    const expiresAt = getTokenExpiry(token);

    function checkExpiry() {
      if (Date.now() >= expiresAt) {
        setUser(null);
        setToken(null);
      }
    }

    const remaining = expiresAt - Date.now();

    if (remaining <= 0) {
      checkExpiry();
      return;
    }

    const timer = window.setTimeout(checkExpiry, remaining);

    window.addEventListener("focus", checkExpiry);
    document.addEventListener("visibilitychange", checkExpiry);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", checkExpiry);
      document.removeEventListener("visibilitychange", checkExpiry);
    };
  }, [token]);

  async function login(email: string, password: string, portal: LoginPortal) {
    const result = await apiLogin(email, password, portal);

    if (getTokenExpiry(result.access_token) <= Date.now()) {
      throw new Error("Invalid or expired session.");
    }

    setUser(result.user);
    setToken(result.access_token);

    return result.user;
  }

  function logout() {
    setUser(null);
    setToken(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}

