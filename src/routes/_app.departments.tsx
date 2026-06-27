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
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Users, Wallet } from "lucide-react";
import { db, useDB, type Department } from "@/lib/store";
import { inr } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/departments")({ component: DepartmentsPage });

type Form = Omit<Department, "id">;
const blank = (): Form => ({ name: "", head: "", budget: 0, status: "Active" });

function DepartmentsPage() {
  const data = useDB();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [deleting, setDeleting] = useState<Department | null>(null);
  const [form, setForm] = useState<Form>(blank());

  const openAdd = () => { setEditing(null); setForm(blank()); setOpen(true); };
  const openEdit = (d: Department) => { setEditing(d); setForm({ name: d.name, head: d.head, budget: d.budget, status: d.status }); setOpen(true); };

  const save = () => {
    if (!form.name) { toast.error("Department name is required"); return; }
    if (editing) { db.departments.update(editing.id, form); toast.success("Department updated"); }
    else { db.departments.add(form); toast.success("Department added"); }
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Departments" subtitle={`${data.departments.length} departments configured`}>
        <Button onClick={openAdd}><Plus className="h-4 w-4 mr-2" />Add Department</Button>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.departments.map((d) => {
          const count = data.employees.filter((e) => e.departmentId === d.id).length;
          return (
            <Card key={d.id} className="p-5 hover:shadow-[var(--shadow-elevated)] transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{d.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Head: {d.head || "—"}</p>
                </div>
                <Badge className={d.status === "Active" ? "bg-success/15 text-success hover:bg-success/15" : "bg-muted text-muted-foreground hover:bg-muted"}>{d.status}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-5">
                <div className="rounded-md bg-secondary p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Users className="h-3.5 w-3.5" /> Employees
                  </div>
                  <p className="text-xl font-semibold mt-1">{count}</p>
                </div>
                <div className="rounded-md bg-secondary p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Wallet className="h-3.5 w-3.5" /> Budget
                  </div>
                  <p className="text-base font-semibold mt-1">{inr(d.budget)}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(d)}><Pencil className="h-3.5 w-3.5 mr-1.5" />Edit</Button>
                <Button variant="outline" size="sm" className="flex-1 text-destructive hover:text-destructive" onClick={() => setDeleting(d)}><Trash2 className="h-3.5 w-3.5 mr-1.5" />Delete</Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Department" : "Add Department"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5"><Label>Department Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Department Head</Label><Input value={form.head} onChange={(e) => setForm({ ...form, head: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Budget (₹)</Label><Input type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} /></div>
            <div className="space-y-1.5"><Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as Department["status"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save}>{editing ? "Save" : "Add"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete department?</AlertDialogTitle><AlertDialogDescription>This will remove {deleting?.name}. Employees in this department will remain but unassigned.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { if (deleting) { db.departments.remove(deleting.id); toast.success("Deleted"); setDeleting(null); } }}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
