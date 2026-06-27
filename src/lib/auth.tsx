import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type User = { email: string; name: string; role: "Admin" | "HR" };

type AuthCtx = {
  user: User | null;
  login: (email: string, password: string) => { ok: true } | { ok: false; error: string };
  logout: () => void;
};

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "worksphere_user_v1";

const PRESETS: Record<string, { password: string; user: User }> = {
  "admin@worksphere.io": { password: "admin123", user: { email: "admin@worksphere.io", name: "Admin User", role: "Admin" } },
  "hr@worksphere.io": { password: "hr123", user: { email: "hr@worksphere.io", name: "HR Manager", role: "HR" } },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const login: AuthCtx["login"] = (email, password) => {
    const rec = PRESETS[email.toLowerCase()];
    if (!rec || rec.password !== password) return { ok: false, error: "Invalid email or password" };
    setUser(rec.user);
    localStorage.setItem(KEY, JSON.stringify(rec.user));
    return { ok: true };
  };
  const logout = () => { setUser(null); localStorage.removeItem(KEY); };

  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth outside provider");
  return c;
}
