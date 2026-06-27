import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { db, useDB, type Payroll } from "@/lib/store";
import { DataTable } from "@/components/DataTable";
import { initials, inr } from "@/lib/format";
import { Download, Pencil, FileText, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { exportToExcel, generatePayslipPDF } from "@/lib/exporters";

export const Route = createFileRoute("/_app/payroll")({ component: PayrollPage });

function PayrollPage() {
  const data = useDB();
  const months = Array.from(new Set(data.payrolls.map((p) => p.month))).sort().reverse();
  const [month, setMonth] = useState(months[0] ?? new Date().toISOString().slice(0, 7));
  const [editing, setEditing] = useState<Payroll | null>(null);

  const rows = data.payrolls
    .filter((p) => p.month === month)
    .map((p) => ({ ...p, employee: data.employees.find((e) => e.id === p.employeeId) }));

  const total = rows.reduce((s, r) => s + r.net, 0);
  const paid = rows.filter((r) => r.status === "Paid").reduce((s, r) => s + r.net, 0);
  const pending = total - paid;

  const generate = () => {
    const m = new Date().toISOString().slice(0, 7);
    data.employees.forEach((e) => {
      const exists = data.payrolls.find((p) => p.employeeId === e.id && p.month === m);
      if (!exists) {
        const basic = e.salary;
        db.payrolls.upsert({ employeeId: e.id, month: m, basic, bonus: 0, deductions: Math.round(basic * 0.1), status: "Pending" });
      }
    });
    setMonth(m);
    toast.success("Payroll generated for current month");
  };

  const downloadPayslip = (r: Payroll & { employee?: { name: string; employeeId: string; designation: string; departmentId: string } }) => {
    if (!r.employee) return;
    const dept = data.departments.find((d) => d.id === r.employee!.departmentId)?.name ?? "—";
    generatePayslipPDF({
      employeeName: r.employee.name, employeeId: r.employee.employeeId,
      designation: r.employee.designation, department: dept,
      month: r.month, basic: r.basic, bonus: r.bonus, deductions: r.deductions, net: r.net,
    });
    toast.success("Payslip downloaded");
  };

  const exportXlsx = () => {
    exportToExcel(`payroll_${month}`, rows.map((r) => ({
      EmployeeID: r.employee?.employeeId, Name: r.employee?.name,
      Month: r.month, Basic: r.basic, Bonus: r.bonus, Deductions: r.deductions, Net: r.net, Status: r.status,
    })));
    toast.success("Exported");
  };

  const save = () => {
    if (!editing) return;
    db.payrolls.upsert({ id: editing.id, employeeId: editing.employeeId, month: editing.month, basic: editing.basic, bonus: editing.bonus, deductions: editing.deductions, status: editing.status });
    toast.success("Payroll updated");
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Payroll" subtitle="Manage salary disbursement and payslips">
        <Select value={month} onValueChange={setMonth}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>{months.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
        </Select>
        <Button variant="outline" onClick={exportXlsx}><Download className="h-4 w-4 mr-2" />Export</Button>
        <Button onClick={generate}>Generate Current Month</Button>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5"><p className="text-xs text-muted-foreground">Total Payroll</p><p className="text-2xl font-semibold mt-1">{inr(total)}</p><p className="text-xs text-muted-foreground mt-2">{rows.length} employees</p></Card>
        <Card className="p-5"><p className="text-xs text-muted-foreground">Paid</p><p className="text-2xl font-semibold mt-1 text-success">{inr(paid)}</p><p className="text-xs text-muted-foreground mt-2">{rows.filter((r) => r.status === "Paid").length} processed</p></Card>
        <Card className="p-5"><p className="text-xs text-muted-foreground">Pending</p><p className="text-2xl font-semibold mt-1 text-warning">{inr(pending)}</p><p className="text-xs text-muted-foreground mt-2">{rows.filter((r) => r.status === "Pending").length} awaiting</p></Card>
      </div>

      <DataTable
        rows={rows}
        searchKeys={[]}
        columns={[
          { key: "employee", header: "Employee", render: (r) => r.employee ? (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-primary/10 text-primary grid place-items-center text-xs font-semibold">{initials(r.employee.name)}</div>
              <div><p className="font-medium">{r.employee.name}</p><p className="text-xs text-muted-foreground">{r.employee.employeeId}</p></div>
            </div>
          ) : "—" },
          { key: "basic", header: "Basic", render: (r) => inr(r.basic) },
          { key: "bonus", header: "Bonus", render: (r) => inr(r.bonus) },
          { key: "deductions", header: "Deductions", render: (r) => inr(r.deductions) },
          { key: "net", header: "Net Pay", render: (r) => <span className="font-semibold">{inr(r.net)}</span> },
          { key: "status", header: "Status", render: (r) => <Badge className={r.status === "Paid" ? "bg-success/15 text-success hover:bg-success/15" : "bg-warning/15 text-warning hover:bg-warning/15"}>{r.status}</Badge> },
        ]}
        actions={(r) => (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="icon" title="Edit" onClick={() => setEditing(r)}><Pencil className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" title="Payslip" onClick={() => downloadPayslip(r)}><FileText className="h-4 w-4" /></Button>
            {r.status === "Pending" && (
              <Button variant="ghost" size="icon" title="Mark Paid" onClick={() => { db.payrolls.markPaid(r.id); toast.success("Marked paid"); }}><CheckCircle2 className="h-4 w-4 text-success" /></Button>
            )}
          </div>
        )}
      />

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Payroll</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4 py-2">
              <div className="space-y-1.5"><Label>Basic Salary</Label><Input type="number" value={editing.basic} onChange={(e) => setEditing({ ...editing, basic: Number(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Bonus</Label><Input type="number" value={editing.bonus} onChange={(e) => setEditing({ ...editing, bonus: Number(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Deductions</Label><Input type="number" value={editing.deductions} onChange={(e) => setEditing({ ...editing, deductions: Number(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Status</Label>
                <Select value={editing.status} onValueChange={(v) => setEditing({ ...editing, status: v as Payroll["status"] })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="Pending">Pending</SelectItem><SelectItem value="Paid">Paid</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="rounded-md bg-secondary p-3 text-sm flex justify-between">
                <span>Net Pay</span><span className="font-semibold">{inr(editing.basic + editing.bonus - editing.deductions)}</span>
              </div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button><Button onClick={save}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
