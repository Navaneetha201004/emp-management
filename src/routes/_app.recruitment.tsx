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
import { db, useDB, type JobApplication } from "@/lib/store";
import { DataTable } from "@/components/DataTable";
import { initials, fmtDate } from "@/lib/format";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/recruitment")({ component: RecruitmentPage });

const STATUSES: JobApplication["status"][] = ["New", "Shortlisted", "Interview", "Hired", "Rejected"];

function RecruitmentPage() {
  const data = useDB();
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", position: "", experience: 0, status: "New" as JobApplication["status"] });

  const counts = STATUSES.map((s) => ({ s, n: data.applications.filter((a) => a.status === s).length }));

  const submit = () => {
    if (!form.name || !form.email || !form.position) { toast.error("Fill required fields"); return; }
    db.applications.add(form);
    toast.success("Application added");
    setOpen(false);
    setForm({ name: "", email: "", phone: "", position: "", experience: 0, status: "New" });
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Recruitment" subtitle="Job applications and hiring pipeline">
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" />Add Application</Button>
      </PageHeader>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {counts.map(({ s, n }) => (
          <Card key={s} className="p-4">
            <p className="text-xs text-muted-foreground">{s}</p>
            <p className="text-2xl font-semibold mt-1">{n}</p>
          </Card>
        ))}
      </div>

      <DataTable
        rows={data.applications.filter((a) => status === "all" || a.status === status)}
        searchKeys={["name", "email", "position"]}
        filters={[{ label: "Status", value: status, setValue: setStatus, options: [
          { label: "All", value: "all" }, ...STATUSES.map((s) => ({ label: s, value: s }))
        ]}]}
        columns={[
          { key: "name", header: "Candidate", render: (a) => (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-primary/10 text-primary grid place-items-center text-xs font-semibold">{initials(a.name)}</div>
              <div><p className="font-medium">{a.name}</p><p className="text-xs text-muted-foreground">{a.email}</p></div>
            </div>
          )},
          { key: "position", header: "Position", sortable: true },
          { key: "experience", header: "Experience", render: (a) => `${a.experience} yrs` },
          { key: "phone", header: "Phone" },
          { key: "appliedAt", header: "Applied", render: (a) => fmtDate(a.appliedAt) },
          { key: "status", header: "Status", render: (a) => (
            <Select value={a.status} onValueChange={(v) => { db.applications.setStatus(a.id, v as JobApplication["status"]); toast.success("Status updated"); }}>
              <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          )},
        ]}
        actions={(a) => (
          <Button variant="ghost" size="icon" onClick={() => { db.applications.remove(a.id); toast.success("Removed"); }}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        )}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Application</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5 col-span-2"><Label>Full Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Email *</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Position *</Label><Input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Experience (yrs)</Label><Input type="number" value={form.experience} onChange={(e) => setForm({ ...form, experience: Number(e.target.value) })} /></div>
            <div className="space-y-1.5 col-span-2"><Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as JobApplication["status"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Add</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
