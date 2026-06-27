import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Building2, ShieldCheck, Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/login")({
  ssr: false,
  component: LoginPage,
});

function LoginPage() {
  const { user, login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("admin@worksphere.io");
  const [password, setPassword] = useState("admin123");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (user) router.navigate({ to: "/dashboard" }); }, [user, router]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const r = login(email, password);
      setLoading(false);
      if (r.ok) {
        toast.success("Welcome back");
        router.navigate({ to: "/dashboard" });
      } else {
        toast.error(r.error);
      }
    }, 400);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-card border-r border-border">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-primary text-primary-foreground grid place-items-center font-bold">W</div>
          <span className="font-semibold tracking-tight text-lg">Worksphere HRMS</span>
        </div>
        <div className="space-y-6 max-w-md">
          <h1 className="text-4xl font-semibold tracking-tight leading-tight">
            The modern workspace for HR teams.
          </h1>
          <p className="text-muted-foreground">
            Manage employees, payroll, attendance and recruitment from a single, enterprise-grade dashboard.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4">
            {[
              { k: "12k+", v: "Companies" },
              { k: "99.9%", v: "Uptime SLA" },
              { k: "24/7", v: "Support" },
            ].map((s) => (
              <div key={s.v}>
                <p className="text-2xl font-semibold text-primary">{s.k}</p>
                <p className="text-xs text-muted-foreground mt-1">{s.v}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Worksphere. All rights reserved.</p>
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12">
        <Card className="w-full max-w-md p-8 shadow-[var(--shadow-elevated)]">
          <div className="lg:hidden flex items-center gap-2.5 mb-6">
            <div className="h-9 w-9 rounded-lg bg-primary text-primary-foreground grid place-items-center font-bold">W</div>
            <span className="font-semibold tracking-tight text-lg">Worksphere</span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">Sign in to your account</h2>
          <p className="text-sm text-muted-foreground mt-1.5">Admin and HR access only</p>

          <form onSubmit={submit} className="space-y-4 mt-6">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-border space-y-2.5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Demo Credentials</p>
            <button type="button" onClick={() => { setEmail("admin@worksphere.io"); setPassword("admin123"); }}
              className="w-full flex items-center gap-3 p-3 rounded-md bg-secondary hover:bg-accent text-left">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <div className="text-sm">
                <p className="font-medium">Admin</p>
                <p className="text-xs text-muted-foreground">admin@worksphere.io / admin123</p>
              </div>
            </button>
            <button type="button" onClick={() => { setEmail("hr@worksphere.io"); setPassword("hr123"); }}
              className="w-full flex items-center gap-3 p-3 rounded-md bg-secondary hover:bg-accent text-left">
              <Building2 className="h-4 w-4 text-primary" />
              <div className="text-sm">
                <p className="font-medium">HR Manager</p>
                <p className="text-xs text-muted-foreground">hr@worksphere.io / hr123</p>
              </div>
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
