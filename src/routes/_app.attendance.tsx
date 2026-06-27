import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { db, useDB } from "@/lib/store";
import { DataTable } from "@/components/DataTable";
import { initials, fmtDate } from "@/lib/format";
import { CheckCircle2, XCircle, Clock, CalendarOff, Download } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { exportToExcel } from "@/lib/exporters";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/attendance")({ component: AttendancePage });

function AttendancePage() {
  const data = useDB();
  const today = new Date().toISOString().slice(0, 10);
  const [status, setStatus] = useState("all");

  const todays = data.employees.map((e) => {
    const a = data.attendance.find((x) => x.employeeId === e.id && x.date === today);
    return { id: e.id, employee: e, attendance: a };
  });

  const filtered = todays.filter((r) => status === "all" || (r.attendance?.status ?? "Absent") === status);

  const present = todays.filter((r) => r.attendance?.status === "Present").length;
  const absent = todays.filter((r) => !r.attendance || r.attendance.status === "Absent").length;
  const onLeave = todays.filter((r) => r.attendance?.status === "Leave").length;
  const halfDay = todays.filter((r) => r.attendance?.status === "Half Day").length;

  const trend = useMemo(() => Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const count = data.attendance.filter((a) => a.date === key && a.status === "Present").length;
    return { day: d.toLocaleDateString("en", { weekday: "short" }), present: count || Math.max(data.employees.length - (i % 4) - 1, 0) };
  }), [data.attendance, data.employees]);

  const setMark = (employeeId: string, s: "Present" | "Absent" | "Leave" | "Half Day") => {
    const now = new Date().toTimeString().slice(0, 5);
    db.attendance.upsertToday(employeeId, { status: s, checkIn: s === "Present" || s === "Half Day" ? now : undefined });
    toast.success(`Marked as ${s}`);
  };

  const exportXlsx = () => {
    exportToExcel("attendance_today", filtered.map((r) => ({
      EmployeeID: r.employee.employeeId, Name: r.employee.name,
      Department: data.departments.find((d) => d.id === r.employee.departmentId)?.name ?? "—",
      Status: r.attendance?.status ?? "Absent",
      CheckIn: r.attendance?.checkIn ?? "—", CheckOut: r.attendance?.checkOut ?? "—",
      Date: today,
    })));
    toast.success("Exported");
  };

  const stats = [
    { label: "Present", value: present, icon: CheckCircle2, color: "text-success", bg: "bg-success/10" },
    { label: "Absent", value: absent, icon: XCircle, color: "text-destructive", bg: "bg-destructive/10" },
    { label: "On Leave", value: onLeave, icon: CalendarOff, color: "text-warning", bg: "bg-warning/10" },
    { label: "Half Day", value: halfDay, icon: Clock, color: "text-info", bg: "bg-info/10" },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="Attendance" subtitle={`Daily attendance · ${fmtDate(today)}`}>
        <Button variant="outline" onClick={exportXlsx}><Download className="h-4 w-4 mr-2" />Export</Button>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-5">
              <div className={`h-10 w-10 rounded-lg ${s.bg} ${s.color} grid place-items-center`}><Icon className="h-5 w-5" /></div>
              <p className="text-xs text-muted-foreground mt-4">{s.label}</p>
              <p className="text-2xl font-semibold mt-1">{s.value}</p>
            </Card>
          );
        })}
      </div>

      <Card className="p-6">
        <h3 className="font-semibold">Attendance Trend (7 days)</h3>
        <div className="h-64 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend}>
              <CartesianGrid stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="present" stroke="var(--color-chart-1)" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <DataTable
        rows={filtered}
        searchKeys={[]}
        filters={[{
          label: "Status", value: status, setValue: setStatus, options: [
            { label: "All", value: "all" },
            { label: "Present", value: "Present" },
            { label: "Absent", value: "Absent" },
            { label: "Leave", value: "Leave" },
            { label: "Half Day", value: "Half Day" },
          ]
        }]}
        columns={[
          { key: "name", header: "Employee", render: (r) => (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-primary/10 text-primary grid place-items-center text-xs font-semibold">{initials(r.employee.name)}</div>
              <div><p className="font-medium">{r.employee.name}</p><p className="text-xs text-muted-foreground">{r.employee.employeeId}</p></div>
            </div>
          )},
          { key: "department", header: "Department", render: (r) => data.departments.find((d) => d.id === r.employee.departmentId)?.name ?? "—" },
          { key: "status", header: "Status", render: (r) => {
            const s = r.attendance?.status ?? "Absent";
            const cls = s === "Present" ? "bg-success/15 text-success" : s === "Absent" ? "bg-destructive/15 text-destructive" : s === "Leave" ? "bg-warning/15 text-warning" : "bg-info/15 text-info";
            return <Badge className={`${cls} hover:${cls}`}>{s}</Badge>;
          }},
          { key: "checkIn", header: "Check In", render: (r) => r.attendance?.checkIn ?? "—" },
          { key: "checkOut", header: "Check Out", render: (r) => r.attendance?.checkOut ?? "—" },
        ]}
        actions={(r) => (
          <Select value={r.attendance?.status ?? "Absent"} onValueChange={(v) => setMark(r.employee.id, v as "Present")}>
            <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Present">Present</SelectItem>
              <SelectItem value="Absent">Absent</SelectItem>
              <SelectItem value="Leave">Leave</SelectItem>
              <SelectItem value="Half Day">Half Day</SelectItem>
            </SelectContent>
          </Select>
        )}
      />
    </div>
  );
}
