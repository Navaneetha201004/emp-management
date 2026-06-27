import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { useDB } from "@/lib/store";
import { inr, fmtDateTime, initials } from "@/lib/format";
import { Users, UserCheck, Building2, CalendarCheck, CalendarDays, Wallet, ArrowUpRight, TrendingUp } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from "recharts";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_app/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const db = useDB();
  const total = db.employees.length;
  const active = db.employees.filter((e) => e.status === "Active").length;
  const today = new Date().toISOString().slice(0, 10);
  const presentToday = db.attendance.filter((a) => a.date === today && a.status === "Present").length;
  const pendingLeaves = db.leaves.filter((l) => l.status === "Pending").length;
  const month = today.slice(0, 7);
  const monthlyPayroll = db.payrolls.filter((p) => p.month === month).reduce((s, p) => s + p.net, 0);

  const deptDist = db.departments.map((d) => ({
    name: d.name,
    value: db.employees.filter((e) => e.departmentId === d.id).length,
  }));

  // Weekly attendance trend (mock from current data)
  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const weekly = weekDays.map((d, i) => ({
    day: d,
    present: Math.max(total - 2 - (i % 3), 0),
    absent: (i % 3) + 1,
  }));

  const colors = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)", "var(--color-primary)"];

  const kpis = [
    { label: "Total Employees", value: total, icon: Users, delta: "+4.2%", color: "text-primary", bg: "bg-primary/10" },
    { label: "Active Employees", value: active, icon: UserCheck, delta: "+1.8%", color: "text-success", bg: "bg-success/10" },
    { label: "Departments", value: db.departments.length, icon: Building2, delta: "+0", color: "text-info", bg: "bg-info/10" },
    { label: "Present Today", value: presentToday, icon: CalendarCheck, delta: `${Math.round((presentToday / total) * 100)}%`, color: "text-success", bg: "bg-success/10" },
    { label: "Pending Leaves", value: pendingLeaves, icon: CalendarDays, delta: "Review", color: "text-warning", bg: "bg-warning/10" },
    { label: "Monthly Payroll", value: inr(monthlyPayroll), icon: Wallet, delta: "Current", color: "text-primary", bg: "bg-primary/10" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="Overview of your organization at a glance." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label} className="p-5 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-shadow">
              <div className="flex items-start justify-between">
                <div className={`h-10 w-10 rounded-lg ${k.bg} ${k.color} grid place-items-center`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-0.5">
                  <TrendingUp className="h-3 w-3" /> {k.delta}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-4">{k.label}</p>
              <p className="text-2xl font-semibold tracking-tight mt-1">{k.value}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Weekly Attendance</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Present vs absent over the week</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly} barCategoryGap={20}>
                <CartesianGrid stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="present" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="absent" fill="var(--color-chart-4)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold">Employee Distribution</h3>
          <p className="text-xs text-muted-foreground mt-0.5">By department</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={deptDist} dataKey="value" nameKey="name" outerRadius={90} innerRadius={55} paddingAngle={2}>
                  {deptDist.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs mt-2">
            {deptDist.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ background: colors[i % colors.length] }} />
                <span className="truncate text-muted-foreground">{d.name}</span>
                <span className="ml-auto font-medium">{d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Department Statistics</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Headcount and budget by department</p>
            </div>
            <Link to="/departments" className="text-xs text-primary font-medium flex items-center gap-1 hover:underline">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="font-medium py-2.5">Department</th>
                  <th className="font-medium">Head</th>
                  <th className="font-medium">Employees</th>
                  <th className="font-medium">Budget</th>
                  <th className="font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {db.departments.map((d) => {
                  const count = db.employees.filter((e) => e.departmentId === d.id).length;
                  return (
                    <tr key={d.id} className="border-b border-border last:border-0">
                      <td className="py-3 font-medium">{d.name}</td>
                      <td className="text-muted-foreground">{d.head}</td>
                      <td>{count}</td>
                      <td className="text-muted-foreground">{inr(d.budget)}</td>
                      <td><Badge variant={d.status === "Active" ? "default" : "secondary"} className={d.status === "Active" ? "bg-success/15 text-success hover:bg-success/15" : ""}>{d.status}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold">Recent Activity</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Latest events across the platform</p>
          <ol className="mt-4 space-y-4 relative before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-border">
            {db.activities.slice(0, 7).map((a) => (
              <li key={a.id} className="flex gap-3 relative">
                <div className="h-8 w-8 rounded-full bg-primary/10 text-primary grid place-items-center text-xs font-semibold relative z-10 shrink-0">
                  {a.type[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{a.message}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{fmtDateTime(a.at)}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
