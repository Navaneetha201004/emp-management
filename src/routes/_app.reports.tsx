import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDB } from "@/lib/store";
import { inr } from "@/lib/format";
import { Download, FileSpreadsheet, FileText, Users, CalendarCheck, Wallet, Building2 } from "lucide-react";
import { exportToExcel, exportToPDF } from "@/lib/exporters";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/reports")({ component: ReportsPage });

function ReportsPage() {
  const data = useDB();

  const empRows = data.employees.map((e) => ({
    EmployeeID: e.employeeId, Name: e.name, Email: e.email, Phone: e.phone,
    Department: data.departments.find((d) => d.id === e.departmentId)?.name ?? "—",
    Designation: e.designation, JoiningDate: e.joiningDate, Salary: e.salary, Status: e.status,
  }));

  const today = new Date().toISOString().slice(0, 10);
  const attRows = data.attendance.filter((a) => a.date === today).map((a) => {
    const e = data.employees.find((x) => x.id === a.employeeId);
    return { Date: a.date, EmployeeID: e?.employeeId, Name: e?.name, Status: a.status, CheckIn: a.checkIn ?? "—", CheckOut: a.checkOut ?? "—" };
  });

  const payRows = data.payrolls.map((p) => {
    const e = data.employees.find((x) => x.id === p.employeeId);
    return { Month: p.month, EmployeeID: e?.employeeId, Name: e?.name, Basic: p.basic, Bonus: p.bonus, Deductions: p.deductions, Net: p.net, Status: p.status };
  });

  const deptRows = data.departments.map((d) => ({
    Department: d.name, Head: d.head, Employees: data.employees.filter((e) => e.departmentId === d.id).length,
    Budget: d.budget, Status: d.status,
  }));

  const reports = [
    { title: "Employee Report", desc: "Complete list of all employees with details", icon: Users, color: "text-primary", bg: "bg-primary/10",
      excel: () => { exportToExcel("employee_report", empRows, "Employees"); toast.success("Excel downloaded"); },
      pdf: () => { exportToPDF("employee_report", "Employee Report", Object.keys(empRows[0] ?? { Name: "" }), empRows.map((r) => Object.values(r) as (string | number)[])); toast.success("PDF downloaded"); },
      count: empRows.length },
    { title: "Attendance Report", desc: "Today's attendance across the organization", icon: CalendarCheck, color: "text-success", bg: "bg-success/10",
      excel: () => { exportToExcel("attendance_report", attRows, "Attendance"); toast.success("Excel downloaded"); },
      pdf: () => { exportToPDF("attendance_report", "Attendance Report", Object.keys(attRows[0] ?? { Date: "" }), attRows.map((r) => Object.values(r) as (string | number)[])); toast.success("PDF downloaded"); },
      count: attRows.length },
    { title: "Payroll Report", desc: "All payroll records across periods", icon: Wallet, color: "text-info", bg: "bg-info/10",
      excel: () => { exportToExcel("payroll_report", payRows, "Payroll"); toast.success("Excel downloaded"); },
      pdf: () => { exportToPDF("payroll_report", "Payroll Report", Object.keys(payRows[0] ?? { Month: "" }), payRows.map((r) => Object.values(r) as (string | number)[])); toast.success("PDF downloaded"); },
      count: payRows.length },
    { title: "Department Report", desc: "Department headcount, budget and status", icon: Building2, color: "text-warning", bg: "bg-warning/10",
      excel: () => { exportToExcel("department_report", deptRows, "Departments"); toast.success("Excel downloaded"); },
      pdf: () => { exportToPDF("department_report", "Department Report", Object.keys(deptRows[0] ?? { Department: "" }), deptRows.map((r) => Object.values(r) as (string | number)[])); toast.success("PDF downloaded"); },
      count: deptRows.length },
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="Reports & Analytics" subtitle="Export business reports in Excel or PDF format" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((r) => {
          const Icon = r.icon;
          return (
            <Card key={r.title} className="p-6">
              <div className="flex items-start gap-4">
                <div className={`h-12 w-12 rounded-lg ${r.bg} ${r.color} grid place-items-center`}><Icon className="h-6 w-6" /></div>
                <div className="flex-1">
                  <h3 className="font-semibold">{r.title}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">{r.desc}</p>
                  <p className="text-xs text-muted-foreground mt-2">{r.count} records</p>
                </div>
              </div>
              <div className="flex gap-2 mt-5">
                <Button variant="outline" className="flex-1" onClick={r.excel}><FileSpreadsheet className="h-4 w-4 mr-2" />Excel</Button>
                <Button variant="outline" className="flex-1" onClick={r.pdf}><FileText className="h-4 w-4 mr-2" />PDF</Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="p-6">
        <h3 className="font-semibold">Quick Insights</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <Stat label="Total Employees" value={data.employees.length} />
          <Stat label="Active" value={data.employees.filter((e) => e.status === "Active").length} />
          <Stat label="Departments" value={data.departments.length} />
          <Stat label="Total Payroll" value={inr(data.payrolls.reduce((s, p) => s + p.net, 0))} />
        </div>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md bg-secondary p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-semibold mt-1">{value}</p>
    </div>
  );
}
