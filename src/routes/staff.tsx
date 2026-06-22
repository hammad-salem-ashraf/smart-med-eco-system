import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getSession, type Session } from "@/lib/demo-auth";
import { actions, useStore, type Staff } from "@/lib/demo-store";

export const Route = createFileRoute("/staff")({
  head: () => ({ meta: [{ title: "Staff — Mediqore" }] }),
  component: StaffPage,
});

const STATUSES: Staff["status"][] = ["On duty", "On call", "Off duty"];
const ROLES: Staff["role"][] = ["Doctor", "Nurse", "Pharmacist", "Lab", "Admin"];

function StaffPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const { staff, hospitals } = useStore();
  const [form, setForm] = useState<Omit<Staff, "id">>({
    name: "", role: "Doctor", department: "Cardiology", email: "", hospital: "Mediqore Central", status: "On duty",
  });

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    setSession(s);
  }, [navigate]);

  if (!session) return null;
  const canManage = session.role === "Admin";

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) return;
    actions.addStaff(form);
    setForm({ ...form, name: "", email: "" });
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="container-page py-16">
        <p className="eyebrow">Medical staff</p>
        <h1 className="mt-4 text-5xl text-foreground">Care team directory</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">Doctors, nurses, pharmacists and lab technicians across all branches.</p>

        <div className="mt-10 grid lg:grid-cols-[2fr_1fr] gap-6">
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-paper text-left text-xs uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3 hidden md:table-cell">Department</th>
                  <th className="px-5 py-3 hidden lg:table-cell">Hospital</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {staff.map(m => (
                  <tr key={m.id}>
                    <td className="px-5 py-3">
                      <p className="text-foreground">{m.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{m.id} · {m.email}</p>
                    </td>
                    <td className="px-5 py-3">{m.role}</td>
                    <td className="px-5 py-3 hidden md:table-cell">{m.department}</td>
                    <td className="px-5 py-3 hidden lg:table-cell">{m.hospital}</td>
                    <td className="px-5 py-3">
                      {canManage ? (
                        <select value={m.status} onChange={e => actions.setStaffStatus(m.id, e.target.value as Staff["status"])}
                          className="rounded-full border border-border bg-paper px-3 py-1 text-xs">
                          {STATUSES.map(s => <option key={s}>{s}</option>)}
                        </select>
                      ) : <span className="text-xs px-3 py-1 rounded-full bg-paper border border-border">{m.status}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {canManage && (
            <form onSubmit={add} className="rounded-2xl border border-border bg-card p-6 space-y-3 h-fit">
              <h3 className="font-display text-xl">Add staff member</h3>
              <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Full name" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
              <input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
              <select value={form.role} onChange={e => setForm({...form, role: e.target.value as Staff["role"]})} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
              <input value={form.department} onChange={e => setForm({...form, department: e.target.value})} placeholder="Department" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
              <select value={form.hospital} onChange={e => setForm({...form, hospital: e.target.value})} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                {hospitals.map(h => <option key={h.id}>{h.name}</option>)}
              </select>
              <button className="btn-primary hover:btn-primary-hover w-full">Add member</button>
            </form>
          )}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
