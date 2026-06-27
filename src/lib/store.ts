import { useSyncExternalStore } from "react";

export type Employee = {
  id: string;
  employeeId: string;
  name: string;
  photo?: string;
  email: string;
  phone: string;
  gender: "Male" | "Female" | "Other";
  dob: string;
  departmentId: string;
  designation: string;
  joiningDate: string;
  salary: number;
  status: "Active" | "On Leave" | "Inactive";
};

export type Department = {
  id: string;
  name: string;
  head: string;
  budget: number;
  status: "Active" | "Inactive";
};

export type Attendance = {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  status: "Present" | "Absent" | "Leave" | "Half Day";
  checkIn?: string;
  checkOut?: string;
};

export type LeaveRequest = {
  id: string;
  employeeId: string;
  type: "Sick" | "Casual" | "Earned" | "Maternity" | "Unpaid";
  from: string;
  to: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  createdAt: string;
};

export type Payroll = {
  id: string;
  employeeId: string;
  month: string; // YYYY-MM
  basic: number;
  bonus: number;
  deductions: number;
  net: number;
  status: "Pending" | "Paid";
};

export type JobApplication = {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  experience: number;
  status: "New" | "Shortlisted" | "Interview" | "Hired" | "Rejected";
  appliedAt: string;
};

export type Performance = {
  id: string;
  employeeId: string;
  period: string;
  rating: number; // 1-5
  goals: string;
  feedback: string;
  reviewedBy: string;
  reviewedAt: string;
};

export type Activity = {
  id: string;
  message: string;
  type: "employee" | "leave" | "payroll" | "attendance" | "department" | "recruitment";
  at: string;
};

export type Notification = {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
};

export type DB = {
  employees: Employee[];
  departments: Department[];
  attendance: Attendance[];
  leaves: LeaveRequest[];
  payrolls: Payroll[];
  applications: JobApplication[];
  performance: Performance[];
  activities: Activity[];
  notifications: Notification[];
};

const STORAGE_KEY = "worksphere_db_v1";

const uid = () => Math.random().toString(36).slice(2, 10);

const todayISO = () => new Date().toISOString().slice(0, 10);
const nowISO = () => new Date().toISOString();

function seed(): DB {
  const departments: Department[] = [
    { id: "d1", name: "Engineering", head: "Aarav Mehta", budget: 1200000, status: "Active" },
    { id: "d2", name: "Human Resources", head: "Priya Sharma", budget: 350000, status: "Active" },
    { id: "d3", name: "Finance", head: "Rohan Verma", budget: 500000, status: "Active" },
    { id: "d4", name: "Sales", head: "Neha Kapoor", budget: 800000, status: "Active" },
    { id: "d5", name: "Marketing", head: "Vikram Singh", budget: 450000, status: "Active" },
    { id: "d6", name: "Operations", head: "Ishita Rao", budget: 600000, status: "Active" },
  ];

  const designations = ["Software Engineer", "Senior Engineer", "Manager", "HR Executive", "Accountant", "Sales Lead", "Designer", "Analyst"];
  const firstNames = ["Aarav", "Priya", "Rohan", "Neha", "Vikram", "Ishita", "Karan", "Anjali", "Rahul", "Sneha", "Arjun", "Meera", "Aditya", "Pooja", "Siddharth", "Riya", "Devansh", "Tanvi", "Yash", "Kavya"];
  const lastNames = ["Mehta", "Sharma", "Verma", "Kapoor", "Singh", "Rao", "Patel", "Iyer", "Nair", "Gupta", "Joshi", "Khan", "Reddy", "Shah", "Das"];

  const employees: Employee[] = Array.from({ length: 24 }).map((_, i) => {
    const dept = departments[i % departments.length];
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[(i * 3) % lastNames.length];
    return {
      id: `e${i + 1}`,
      employeeId: `EMP${(1001 + i).toString()}`,
      name: `${fn} ${ln}`,
      email: `${fn.toLowerCase()}.${ln.toLowerCase()}@worksphere.io`,
      phone: `+91 9${(800000000 + i * 1234).toString().slice(0, 9)}`,
      gender: i % 3 === 0 ? "Female" : "Male",
      dob: `199${i % 10}-0${(i % 9) + 1}-1${i % 9}`,
      departmentId: dept.id,
      designation: designations[i % designations.length],
      joiningDate: `202${1 + (i % 4)}-0${(i % 9) + 1}-1${(i % 9) + 0}`,
      salary: 35000 + (i % 8) * 12000,
      status: i % 11 === 0 ? "On Leave" : i % 13 === 0 ? "Inactive" : "Active",
    };
  });

  const today = todayISO();
  const attendance: Attendance[] = employees.map((e, i) => ({
    id: `a${i}`,
    employeeId: e.id,
    date: today,
    status: i % 7 === 0 ? "Absent" : i % 11 === 0 ? "Leave" : "Present",
    checkIn: i % 7 === 0 ? undefined : "09:1" + (i % 9),
    checkOut: i % 7 === 0 ? undefined : "18:0" + (i % 9),
  }));

  const leaves: LeaveRequest[] = employees.slice(0, 6).map((e, i) => ({
    id: `l${i}`,
    employeeId: e.id,
    type: (["Sick", "Casual", "Earned", "Maternity"] as const)[i % 4],
    from: today,
    to: today,
    reason: "Personal work",
    status: (["Pending", "Approved", "Pending", "Rejected"] as const)[i % 4],
    createdAt: nowISO(),
  }));

  const month = today.slice(0, 7);
  const payrolls: Payroll[] = employees.map((e, i) => {
    const basic = e.salary;
    const bonus = i % 5 === 0 ? 5000 : 0;
    const deductions = Math.round(basic * 0.1);
    return {
      id: `p${i}`,
      employeeId: e.id,
      month,
      basic, bonus, deductions,
      net: basic + bonus - deductions,
      status: i % 4 === 0 ? "Pending" : "Paid",
    };
  });

  const applications: JobApplication[] = [
    { id: "ap1", name: "Aditi Sen", email: "aditi@example.com", phone: "+91 9876512345", position: "Frontend Engineer", experience: 3, status: "Shortlisted", appliedAt: nowISO() },
    { id: "ap2", name: "Manav Roy", email: "manav@example.com", phone: "+91 9876512346", position: "Product Manager", experience: 5, status: "Interview", appliedAt: nowISO() },
    { id: "ap3", name: "Sara Khan", email: "sara@example.com", phone: "+91 9876512347", position: "HR Executive", experience: 2, status: "New", appliedAt: nowISO() },
    { id: "ap4", name: "Dev Patel", email: "dev@example.com", phone: "+91 9876512348", position: "Data Analyst", experience: 4, status: "New", appliedAt: nowISO() },
  ];

  const performance: Performance[] = employees.slice(0, 8).map((e, i) => ({
    id: `pf${i}`,
    employeeId: e.id,
    period: "Q3 2026",
    rating: 3 + (i % 3),
    goals: "Deliver platform upgrade and mentor juniors.",
    feedback: "Consistent performer with strong collaboration.",
    reviewedBy: "Priya Sharma",
    reviewedAt: nowISO(),
  }));

  const activities: Activity[] = [
    { id: uid(), message: "New employee onboarded: Aarav Mehta", type: "employee", at: nowISO() },
    { id: uid(), message: "Payroll processed for current month", type: "payroll", at: nowISO() },
    { id: uid(), message: "3 leave requests pending approval", type: "leave", at: nowISO() },
    { id: uid(), message: "Department 'Operations' budget updated", type: "department", at: nowISO() },
    { id: uid(), message: "Application received for Product Manager", type: "recruitment", at: nowISO() },
  ];

  const notifications: Notification[] = [
    { id: uid(), title: "Leave request", body: "Neha Kapoor requested 2 days casual leave.", at: nowISO(), read: false },
    { id: uid(), title: "Payroll due", body: "Monthly payroll ready for review.", at: nowISO(), read: false },
    { id: uid(), title: "New application", body: "Aditi Sen applied for Frontend Engineer.", at: nowISO(), read: true },
  ];

  return { employees, departments, attendance, leaves, payrolls, applications, performance, activities, notifications };
}

function load(): DB {
  if (typeof window === "undefined") return seed();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const s = seed();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      return s;
    }
    return JSON.parse(raw) as DB;
  } catch {
    return seed();
  }
}

let state: DB = typeof window !== "undefined" ? load() : seed();
const listeners = new Set<() => void>();

function persist() {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  listeners.forEach((l) => l());
}

export const store = {
  get: () => state,
  subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l); },
  reset() { state = seed(); persist(); },
  update(fn: (db: DB) => DB) { state = fn(state); persist(); },
  addActivity(message: string, type: Activity["type"]) {
    state = { ...state, activities: [{ id: uid(), message, type, at: nowISO() }, ...state.activities].slice(0, 50) };
    persist();
  },
};

// Hooks
export function useDB(): DB {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

// CRUD helpers
export const db = {
  employees: {
    add(e: Omit<Employee, "id">) {
      const newE: Employee = { ...e, id: uid() };
      store.update((s) => ({ ...s, employees: [newE, ...s.employees] }));
      store.addActivity(`New employee added: ${e.name}`, "employee");
      return newE;
    },
    update(id: string, patch: Partial<Employee>) {
      store.update((s) => ({ ...s, employees: s.employees.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
      store.addActivity(`Employee updated`, "employee");
    },
    remove(id: string) {
      store.update((s) => ({ ...s, employees: s.employees.filter((x) => x.id !== id) }));
      store.addActivity(`Employee removed`, "employee");
    },
  },
  departments: {
    add(d: Omit<Department, "id">) {
      store.update((s) => ({ ...s, departments: [{ ...d, id: uid() }, ...s.departments] }));
      store.addActivity(`Department added: ${d.name}`, "department");
    },
    update(id: string, patch: Partial<Department>) {
      store.update((s) => ({ ...s, departments: s.departments.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
      store.addActivity(`Department updated`, "department");
    },
    remove(id: string) {
      store.update((s) => ({ ...s, departments: s.departments.filter((x) => x.id !== id) }));
      store.addActivity(`Department removed`, "department");
    },
  },
  attendance: {
    upsertToday(employeeId: string, patch: Partial<Attendance>) {
      const date = todayISO();
      store.update((s) => {
        const existing = s.attendance.find((a) => a.employeeId === employeeId && a.date === date);
        if (existing) {
          return { ...s, attendance: s.attendance.map((a) => (a.id === existing.id ? { ...a, ...patch } : a)) };
        }
        return { ...s, attendance: [{ id: uid(), employeeId, date, status: "Present", ...patch }, ...s.attendance] };
      });
    },
  },
  leaves: {
    add(l: Omit<LeaveRequest, "id" | "createdAt">) {
      store.update((s) => ({ ...s, leaves: [{ ...l, id: uid(), createdAt: nowISO() }, ...s.leaves] }));
      store.addActivity(`New leave request submitted`, "leave");
    },
    setStatus(id: string, status: LeaveRequest["status"]) {
      store.update((s) => ({ ...s, leaves: s.leaves.map((x) => (x.id === id ? { ...x, status } : x)) }));
      store.addActivity(`Leave ${status.toLowerCase()}`, "leave");
    },
    remove(id: string) {
      store.update((s) => ({ ...s, leaves: s.leaves.filter((x) => x.id !== id) }));
    },
  },
  payrolls: {
    upsert(p: Omit<Payroll, "id" | "net"> & { id?: string }) {
      const net = p.basic + p.bonus - p.deductions;
      store.update((s) => {
        if (p.id) return { ...s, payrolls: s.payrolls.map((x) => (x.id === p.id ? { ...x, ...p, net } : x)) };
        return { ...s, payrolls: [{ ...p, net, id: uid() }, ...s.payrolls] };
      });
      store.addActivity(`Payroll updated`, "payroll");
    },
    markPaid(id: string) {
      store.update((s) => ({ ...s, payrolls: s.payrolls.map((x) => (x.id === id ? { ...x, status: "Paid" } : x)) }));
    },
    remove(id: string) {
      store.update((s) => ({ ...s, payrolls: s.payrolls.filter((x) => x.id !== id) }));
    },
  },
  applications: {
    add(a: Omit<JobApplication, "id" | "appliedAt">) {
      store.update((s) => ({ ...s, applications: [{ ...a, id: uid(), appliedAt: nowISO() }, ...s.applications] }));
      store.addActivity(`New application from ${a.name}`, "recruitment");
    },
    setStatus(id: string, status: JobApplication["status"]) {
      store.update((s) => ({ ...s, applications: s.applications.map((x) => (x.id === id ? { ...x, status } : x)) }));
    },
    remove(id: string) {
      store.update((s) => ({ ...s, applications: s.applications.filter((x) => x.id !== id) }));
    },
  },
  performance: {
    add(p: Omit<Performance, "id" | "reviewedAt">) {
      store.update((s) => ({ ...s, performance: [{ ...p, id: uid(), reviewedAt: nowISO() }, ...s.performance] }));
    },
    remove(id: string) {
      store.update((s) => ({ ...s, performance: s.performance.filter((x) => x.id !== id) }));
    },
  },
  notifications: {
    markAllRead() {
      store.update((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }));
    },
  },
};
