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

function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem("secsim_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(getStoredUser);

  const login = (username: string, password: string) => {
    if (!username.trim()) throw new Error("OPERATOR ID required.");
    if (password.length < 4) throw new Error("Clearance code must be 4+ characters.");
    const u: User = {
      username: username.trim().toUpperCase(),
      loginTime: Date.now(),
      clearanceLevel: 5,
    };
    localStorage.setItem("secsim_user", JSON.stringify(u));
    setUser(u);
  };

  const register = (username: string, email: string, password: string) => {
    if (!username.trim()) throw new Error("OPERATOR ID required.");
    if (!email.includes("@")) throw new Error("Valid email address required.");
    if (password.length < 6) throw new Error("Clearance code must be 6+ characters.");
    const u: User = {
      username: username.trim().toUpperCase(),
      email,
      loginTime: Date.now(),
      clearanceLevel: 5,
    };
    localStorage.setItem("secsim_user", JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("secsim_user");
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
