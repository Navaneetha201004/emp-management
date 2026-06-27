import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Check, X } from "lucide-react";
import { db, useDB, type LeaveRequest } from "@/lib/store";
import { DataTable } from "@/components/DataTable";
import { fmtDate, initials } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/leave")({ component: LeavePage });

function LeavePage() {
  const data = useDB();
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ employeeId: "", type: "Casual" as LeaveRequest["type"], from: "", to: "", reason: "" });

  const rows = data.leaves
    .filter((l) => status === "all" || l.status === status)
    .map((l) => ({ ...l, employee: data.employees.find((e) => e.id === l.employeeId) }));

  const submit = () => {
    if (!form.employeeId || !form.from || !form.to) { toast.error("Fill all fields"); return; }
    db.leaves.add({ ...form, status: "Pending" });
    toast.success("Leave request submitted");
    setOpen(false);
    setForm({ employeeId: "", type: "Casual", from: "", to: "", reason: "" });
  };

  const pending = data.leaves.filter((l) => l.status === "Pending").length;
  const approved = data.leaves.filter((l) => l.status === "Approved").length;
  const rejected = data.leaves.filter((l) => l.status === "Rejected").length;

  return (
    <div className="space-y-4">
      <PageHeader title="Leave Management" subtitle="Review and process leave requests">
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" />New Request</Button>
      </PageHeader>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Pending", value: pending, cls: "bg-warning/10 text-warning" },
          { label: "Approved", value: approved, cls: "bg-success/10 text-success" },
          { label: "Rejected", value: rejected, cls: "bg-destructive/10 text-destructive" },
        ].map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-semibold mt-1">{s.value}</p>
            <div className={`mt-3 inline-flex px-2 py-0.5 rounded text-xs font-medium ${s.cls}`}>{s.label} requests</div>
          </Card>
        ))}
      </div>

      <DataTable
        rows={rows}
        searchKeys={["reason"]}
        filters={[{ label: "Status", value: status, setValue: setStatus, options: [
          { label: "All", value: "all" }, { label: "Pending", value: "Pending" },
          { label: "Approved", value: "Approved" }, { label: "Rejected", value: "Rejected" },
        ]}]}
        columns={[
          { key: "employee", header: "Employee", render: (r) => r.employee ? (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-primary/10 text-primary grid place-items-center text-xs font-semibold">{initials(r.employee.name)}</div>
              <div><p className="font-medium">{r.employee.name}</p><p className="text-xs text-muted-foreground">{r.employee.employeeId}</p></div>
            </div>
          ) : "—" },
          { key: "type", header: "Type" },
          { key: "from", header: "From", render: (r) => fmtDate(r.from) },
          { key: "to", header: "To", render: (r) => fmtDate(r.to) },
          { key: "reason", header: "Reason", render: (r) => <span className="text-muted-foreground text-xs">{r.reason || "—"}</span> },
          { key: "status", header: "Status", render: (r) => {
            const cls = r.status === "Approved" ? "bg-success/15 text-success" : r.status === "Rejected" ? "bg-destructive/15 text-destructive" : "bg-warning/15 text-warning";
            return <Badge className={`${cls} hover:${cls}`}>{r.status}</Badge>;
          }},
        ]}
        actions={(r) => r.status === "Pending" ? (
          <div className="flex justify-end gap-1">
            <Button size="sm" variant="outline" className="h-8 text-success hover:text-success" onClick={() => { db.leaves.setStatus(r.id, "Approved"); toast.success("Approved"); }}><Check className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline" className="h-8 text-destructive hover:text-destructive" onClick={() => { db.leaves.setStatus(r.id, "Rejected"); toast.success("Rejected"); }}><X className="h-4 w-4" /></Button>
          </div>
        ) : (
          <Button size="sm" variant="ghost" className="h-8" onClick={() => { db.leaves.remove(r.id); toast.success("Removed"); }}>Delete</Button>
        )}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Leave Request</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5"><Label>Employee</Label>
              <Select value={form.employeeId} onValueChange={(v) => setForm({ ...form, employeeId: v })}>
                <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                <SelectContent>{data.employees.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as LeaveRequest["type"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(["Sick", "Casual", "Earned", "Maternity", "Unpaid"] as const).map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>From</Label><Input type="date" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>To</Label><Input type="date" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Reason</Label><Textarea rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit}>Submit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
