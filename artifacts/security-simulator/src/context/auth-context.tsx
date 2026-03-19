import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export interface User {
  uid: string;
  username: string;
  email: string;
  clearanceLevel: number;
  loginTime: number;
}

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx | null>(null);

function mapFirebaseError(code: string): string {
  switch (code) {
    case "auth/email-already-in-use": return "This email is already registered. Please login.";
    case "auth/user-not-found":
    case "auth/invalid-credential": return "Operator not found or invalid credentials. Access denied.";
    case "auth/wrong-password": return "Invalid clearance code. Access denied.";
    case "auth/invalid-email": return "Invalid email format.";
    case "auth/weak-password": return "Clearance code too weak. Use 6+ characters.";
    case "auth/too-many-requests": return "Too many failed attempts. Try again later.";
    case "auth/network-request-failed": return "Network error. Check your connection.";
    default: return "Authentication failed. Try again.";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const snap = await getDoc(doc(db, "users", firebaseUser.uid));
          if (snap.exists()) {
            const data = snap.data();
            setUser({
              uid: firebaseUser.uid,
              username: data.username ?? firebaseUser.email!.split("@")[0].toUpperCase(),
              email: firebaseUser.email!,
              clearanceLevel: data.clearanceLevel ?? 5,
              loginTime: Date.now(),
            });
          } else {
            setUser(null);
          }
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      throw new Error(mapFirebaseError(err.code));
    }
  };

  const register = async (username: string, email: string, password: string) => {
    if (!username.trim()) throw new Error("OPERATOR ID required.");
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", cred.user.uid), {
        username: username.trim().toUpperCase(),
        email,
        clearanceLevel: 5,
        createdAt: new Date().toISOString(),
      });
      await signOut(auth);
    } catch (err: any) {
      if (err.message.startsWith("OPERATOR")) throw err;
      throw new Error(mapFirebaseError(err.code));
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
