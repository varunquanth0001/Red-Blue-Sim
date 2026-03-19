import { createContext, useContext, useState, ReactNode } from "react";

interface User {
  username: string;
  email?: string;
  loginTime: number;
  clearanceLevel: number;
}

interface AuthCtx {
  user: User | null;
  login: (username: string, password: string) => void;
  register: (username: string, email: string, password: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthCtx | null>(null);

const USERS_KEY = "secsim_users";
const SESSION_KEY = "secsim_session";

function getStoredSession(): User | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getStoredUsers(): Record<string, { password: string; email: string }> {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(getStoredSession);

  const login = (username: string, password: string) => {
    if (!username.trim()) throw new Error("OPERATOR ID required.");
    if (password.length < 4) throw new Error("Clearance code must be at least 4 characters.");

    const users = getStoredUsers();
    const key = username.trim().toUpperCase();

    if (!users[key]) throw new Error("Operator not found. Please sign up first.");
    if (users[key].password !== password) throw new Error("Invalid clearance code. Access denied.");

    const u: User = {
      username: key,
      email: users[key].email,
      loginTime: Date.now(),
      clearanceLevel: 5,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(u));
    setUser(u);
  };

  const register = (username: string, email: string, password: string) => {
    if (!username.trim()) throw new Error("OPERATOR ID required.");
    if (!email.includes("@")) throw new Error("Valid email address required.");
    if (password.length < 6) throw new Error("Clearance code must be at least 6 characters.");

    const users = getStoredUsers();
    const key = username.trim().toUpperCase();

    if (users[key]) throw new Error(`Operator ID "${key}" already exists. Choose another.`);

    users[key] = { password, email };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
