import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { db, useDB } from "@/lib/store";
import { DataTable } from "@/components/DataTable";
import { initials, fmtDate } from "@/lib/format";
import { Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/performance")({ component: PerformancePage });

function PerformancePage() {
  const data = useDB();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ employeeId: "", period: "Q3 2026", rating: 4, goals: "", feedback: "", reviewedBy: "" });

  const rows = data.performance.map((p) => ({ ...p, employee: data.employees.find((e) => e.id === p.employeeId) }));

  const avg = rows.length ? (rows.reduce((s, r) => s + r.rating, 0) / rows.length).toFixed(1) : "0.0";
  const top = rows.filter((r) => r.rating >= 4).length;

  const submit = () => {
    if (!form.employeeId) { toast.error("Select employee"); return; }
    db.performance.add(form);
    toast.success("Review added");
    setOpen(false);
    setForm({ employeeId: "", period: "Q3 2026", rating: 4, goals: "", feedback: "", reviewedBy: "" });
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Performance" subtitle="Track reviews, goals and ratings">
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" />New Review</Button>
      </PageHeader>

      <div className="grid grid-cols-3 gap-4">
        <Card className="p-5"><p className="text-xs text-muted-foreground">Reviews</p><p className="text-2xl font-semibold mt-1">{rows.length}</p></Card>
        <Card className="p-5"><p className="text-xs text-muted-foreground">Average Rating</p><p className="text-2xl font-semibold mt-1">{avg}/5</p></Card>
        <Card className="p-5"><p className="text-xs text-muted-foreground">Top Performers</p><p className="text-2xl font-semibold mt-1 text-success">{top}</p></Card>
      </div>

      <DataTable
        rows={rows}
        searchKeys={["period", "feedback"]}
        columns={[
          { key: "employee", header: "Employee", render: (r) => r.employee ? (
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-primary/10 text-primary grid place-items-center text-xs font-semibold">{initials(r.employee.name)}</div>
              <div><p className="font-medium">{r.employee.name}</p><p className="text-xs text-muted-foreground">{r.employee.designation}</p></div>
            </div>
          ) : "—" },
          { key: "period", header: "Period" },
          { key: "rating", header: "Rating", render: (r) => (
            <div className="flex items-center gap-0.5">
              {[1,2,3,4,5].map((i) => <Star key={i} className={`h-4 w-4 ${i <= r.rating ? "fill-warning text-warning" : "text-muted"}`} />)}
            </div>
          )},
          { key: "reviewedBy", header: "Reviewed By" },
          { key: "reviewedAt", header: "Date", render: (r) => fmtDate(r.reviewedAt) },
        ]}
        actions={(r) => <Button variant="ghost" size="icon" onClick={() => { db.performance.remove(r.id); toast.success("Removed"); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Performance Review</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5"><Label>Employee *</Label>
              <Select value={form.employeeId} onValueChange={(v) => setForm({ ...form, employeeId: v })}>
                <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                <SelectContent>{data.employees.map((e) => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Period</Label><Input value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Rating</Label>
                <Select value={String(form.rating)} onValueChange={(v) => setForm({ ...form, rating: Number(v) })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{[1,2,3,4,5].map((n) => <SelectItem key={n} value={String(n)}>{n} Star{n > 1 ? "s" : ""}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5"><Label>Reviewed By</Label><Input value={form.reviewedBy} onChange={(e) => setForm({ ...form, reviewedBy: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Goals</Label><Textarea rows={2} value={form.goals} onChange={(e) => setForm({ ...form, goals: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Feedback</Label><Textarea rows={3} value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
