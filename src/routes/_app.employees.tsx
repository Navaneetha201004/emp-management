import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Eye, Download } from "lucide-react";
import { db, useDB, type Employee } from "@/lib/store";
import { DataTable } from "@/components/DataTable";
import { inr, fmtDate, initials } from "@/lib/format";
import { toast } from "sonner";
import { exportToExcel } from "@/lib/exporters";

export const Route = createFileRoute("/_app/employees")({
  component: EmployeesPage,
});

type FormState = Omit<Employee, "id">;
const blank = (): FormState => ({
  employeeId: `EMP${Math.floor(1000 + Math.random() * 9000)}`,
  name: "", email: "", phone: "", gender: "Male", dob: "",
  departmentId: "", designation: "", joiningDate: new Date().toISOString().slice(0, 10),
  salary: 50000, status: "Active",
});

function EmployeesPage() {
  const data = useDB();
  const [dept, setDept] = useState("all");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(false);
  const [viewing, setViewing] = useState<Employee | null>(null);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState<Employee | null>(null);
  const [form, setForm] = useState<FormState>(blank());

  const filtered = data.employees.filter((e) =>
    (dept === "all" || e.departmentId === dept) &&
    (status === "all" || e.status === status)
  );

  const openAdd = () => { setEditing(null); setForm(blank()); setOpen(true); };
  const openEdit = (e: Employee) => { setEditing(e); setForm({ ...e }); setOpen(true); };

  const save = () => {
    if (!form.name || !form.email || !form.departmentId) {
      toast.error("Please fill required fields");
      return;
    }
    if (editing) {
      db.employees.update(editing.id, form);
      toast.success("Employee updated");
    } else {
      db.employees.add(form);
      toast.success("Employee added");
    }
    setOpen(false);
  };

  const exportXlsx = () => {
    exportToExcel("employees", filtered.map((e) => {
      const d = data.departments.find((x) => x.id === e.departmentId);
      return {
        EmployeeID: e.employeeId, Name: e.name, Email: e.email, Phone: e.phone,
        Gender: e.gender, DOB: e.dob, Department: d?.name ?? "—", Designation: e.designation,
        JoiningDate: e.joiningDate, Salary: e.salary, Status: e.status,
      };
    }));
    toast.success("Exported to Excel");
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Employees" subtitle={`${data.employees.length} total employees in the organization`}>
        <Button variant="outline" onClick={exportXlsx}><Download className="h-4 w-4 mr-2" />Export</Button>
        <Button onClick={openAdd}><Plus className="h-4 w-4 mr-2" />Add Employee</Button>
      </PageHeader>

      <DataTable
        rows={filtered}
        searchKeys={["name", "email", "employeeId", "designation"]}
        filters={[
          { label: "Department", value: dept, setValue: setDept, options: [{ label: "All Departments", value: "all" }, ...data.departments.map((d) => ({ label: d.name, value: d.id }))] },
          { label: "Status", value: status, setValue: setStatus, options: [
            { label: "All Status", value: "all" }, { label: "Active", value: "Active" },
            { label: "On Leave", value: "On Leave" }, { label: "Inactive", value: "Inactive" },
          ]},
        ]}
        columns={[
          { key: "name", header: "Employee", sortable: true, render: (e) => (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-primary/10 text-primary grid place-items-center text-xs font-semibold">{initials(e.name)}</div>
              <div>
                <p className="font-medium">{e.name}</p>
                <p className="text-xs text-muted-foreground">{e.employeeId}</p>
              </div>
            </div>
          )},
          { key: "email", header: "Contact", render: (e) => (
            <div className="text-xs">
              <p>{e.email}</p>
              <p className="text-muted-foreground">{e.phone}</p>
            </div>
          )},
          { key: "departmentId", header: "Department", sortable: true, accessor: (e) => data.departments.find((d) => d.id === e.departmentId)?.name ?? "",
            render: (e) => <span>{data.departments.find((d) => d.id === e.departmentId)?.name ?? "—"}</span> },
          { key: "designation", header: "Designation", sortable: true },
          { key: "salary", header: "Salary", sortable: true, render: (e) => inr(e.salary) },
          { key: "status", header: "Status", render: (e) => (
            <Badge className={
              e.status === "Active" ? "bg-success/15 text-success hover:bg-success/15"
              : e.status === "On Leave" ? "bg-warning/15 text-warning hover:bg-warning/15"
              : "bg-muted text-muted-foreground hover:bg-muted"
            }>{e.status}</Badge>
          )},
        ]}
        actions={(e) => (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="icon" onClick={() => setViewing(e)}><Eye className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" onClick={() => openEdit(e)}><Pencil className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" onClick={() => setDeleting(e)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </div>
        )}
      />

      {/* Add/Edit Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Employee" : "Add New Employee"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
            <Field label="Employee ID"><Input value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} /></Field>
            <Field label="Full Name *"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Email *"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Gender">
              <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v as Employee["gender"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Date of Birth"><Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></Field>
            <Field label="Department *">
              <Select value={form.departmentId} onValueChange={(v) => setForm({ ...form, departmentId: v })}>
                <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                <SelectContent>
                  {data.departments.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Designation"><Input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></Field>
            <Field label="Joining Date"><Input type="date" value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} /></Field>
            <Field label="Salary (₹)"><Input type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })} /></Field>
            <Field label="Status">
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as Employee["status"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="On Leave">On Leave</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save}>{editing ? "Save Changes" : "Add Employee"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Modal */}
      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Employee Details</DialogTitle></DialogHeader>
          {viewing && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary">
                <div className="h-14 w-14 rounded-full bg-primary text-primary-foreground grid place-items-center font-semibold text-lg">{initials(viewing.name)}</div>
                <div>
                  <p className="font-semibold text-lg">{viewing.name}</p>
                  <p className="text-sm text-muted-foreground">{viewing.designation}</p>
                  <p className="text-xs text-muted-foreground">{viewing.employeeId}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Info label="Email" value={viewing.email} />
                <Info label="Phone" value={viewing.phone} />
                <Info label="Gender" value={viewing.gender} />
                <Info label="Date of Birth" value={fmtDate(viewing.dob)} />
                <Info label="Department" value={data.departments.find((d) => d.id === viewing.departmentId)?.name ?? "—"} />
                <Info label="Joining Date" value={fmtDate(viewing.joiningDate)} />
                <Info label="Salary" value={inr(viewing.salary)} />
                <Info label="Status" value={viewing.status} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete employee?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently remove {deleting?.name} from the system.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (deleting) { db.employees.remove(deleting.id); toast.success("Employee deleted"); setDeleting(null); } }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label className="text-xs">{label}</Label>{children}</div>;
}
function Info({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="font-medium">{value}</p></div>;
}
