import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/lib/auth";
import { store } from "@/lib/store";
import { initials } from "@/lib/format";
import { toast } from "sonner";
import { useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_app/settings")({ component: SettingsPage });

function SettingsPage() {
  const { user } = useAuth();
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyPush, setNotifyPush] = useState(true);
  const [weekly, setWeekly] = useState(false);

  if (!user) return null;

  return (
    <div className="space-y-4 max-w-4xl">
      <PageHeader title="Settings" subtitle="Manage your account and preferences" />

      <Card className="p-6">
        <h3 className="font-semibold">Profile</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Your account information</p>
        <div className="flex items-center gap-4 mt-5 pb-5 border-b border-border">
          <div className="h-16 w-16 rounded-full bg-primary text-primary-foreground grid place-items-center font-semibold text-xl">{initials(user.name)}</div>
          <div>
            <p className="font-medium">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <span className="inline-flex mt-1.5 px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary">{user.role}</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          <div className="space-y-1.5"><Label>Full Name</Label><Input defaultValue={user.name} /></div>
          <div className="space-y-1.5"><Label>Email</Label><Input defaultValue={user.email} /></div>
          <div className="space-y-1.5"><Label>Phone</Label><Input placeholder="+91 98765 43210" /></div>
          <div className="space-y-1.5"><Label>Role</Label><Input defaultValue={user.role} disabled /></div>
        </div>
        <div className="flex justify-end mt-5"><Button onClick={() => toast.success("Profile saved")}>Save Changes</Button></div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold">Notifications</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Configure how you want to be notified</p>
        <div className="mt-5 space-y-4">
          <Row label="Email notifications" desc="Get notified via email about important updates" checked={notifyEmail} onChange={setNotifyEmail} />
          <Row label="Push notifications" desc="Real-time push notifications in the app" checked={notifyPush} onChange={setNotifyPush} />
          <Row label="Weekly summary" desc="Receive a weekly digest of HR activity" checked={weekly} onChange={setWeekly} />
        </div>
      </Card>

      <Card className="p-6 border-destructive/30">
        <h3 className="font-semibold text-destructive">Danger Zone</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Reset all data to seed values. This cannot be undone.</p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="mt-4 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive">Reset Demo Data</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Reset all data?</AlertDialogTitle><AlertDialogDescription>This will replace all employees, departments, attendance, payroll, and applications with seed data.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { store.reset(); toast.success("Data reset"); }}>Reset</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    </div>
  );
}

function Row({ label, desc, checked, onChange }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-border last:border-0">
      <div><p className="text-sm font-medium">{label}</p><p className="text-xs text-muted-foreground">{desc}</p></div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
