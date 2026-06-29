import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getSession, type Session } from "@/lib/demo-auth";
import { actions, useStore, type Patient } from "@/lib/demo-store";

export const Route = createFileRoute("/patients")({
  head: () => ({ meta: [{ title: "Patients — Mediqore" }] }),
  component: PatientsPage,
});

const EMPTY: Omit<Patient, "id"> = {
  name: "", dob: "", sex: "F", bloodType: "A+", phone: "", allergies: [], conditions: [], insurance: "",
};

function PatientsPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const { patients, appointments, prescriptions, labOrders } = useStore();
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Patient, "id">>(EMPTY);

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    if (s.role === "Patient" || s.role === "Pharmacist" || s.role === "Lab") {
      navigate({ to: "/dashboards", search: { role: s.role } });
      return;
    }
    setSession(s);
  }, [navigate]);

  const filtered = useMemo(
    () => patients.filter(p => p.name.toLowerCase().includes(q.toLowerCase()) || p.id.includes(q)),
    [patients, q],
  );
  const selected = patients.find(p => p.id === selectedId) ?? filtered[0];
  const canManage = session?.role === "Admin" || session?.role === "Nurse" || session?.role === "Doctor";

  function startEdit(p: Patient) {
    setEditingId(p.id);
    setSelectedId(p.id);
    const { id: _id, ...rest } = p;
    setForm(rest);
  }
  function cancelEdit() { setEditingId(null); setForm(EMPTY); }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.dob) return;
    if (editingId) actions.updatePatient(editingId, form);
    else actions.addPatient(form);
    setEditingId(null);
    setForm(EMPTY);
  }
  function remove(id: string) {
    if (!confirm("Delete this patient record?")) return;
    actions.deletePatient(id);
    if (selectedId === id) setSelectedId(null);
    if (editingId === id) cancelEdit();
  }

  if (!session) return null;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="container-page py-16">
        <p className="eyebrow">Patients</p>
        <h1 className="mt-4 text-5xl text-foreground">Patient registry</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">Search, register, update and remove unified patient records.</p>

        <div className="mt-10 grid lg:grid-cols-[1fr_2fr] gap-6">
          <div className="rounded-2xl border border-border bg-card">
            <div className="border-b border-border px-5 py-4 space-y-3">
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name or ID"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
              <p className="text-xs text-muted-foreground font-mono">{filtered.length} records</p>
            </div>
            <ul className="max-h-[480px] overflow-auto divide-y divide-border">
              {filtered.map(p => (
                <li key={p.id} className={`flex items-center ${selected?.id === p.id ? "bg-paper" : ""}`}>
                  <button onClick={() => setSelectedId(p.id)}
                    className="flex-1 text-left px-5 py-3 hover:bg-paper">
                    <p className="text-foreground">{p.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{p.id} · {p.sex} · {p.bloodType}</p>
                  </button>
                  {canManage && (
                    <div className="flex gap-1 pr-3">
                      <button onClick={() => startEdit(p)} className="text-xs px-2 py-1 rounded-md border border-border hover:bg-background">Edit</button>
                      <button onClick={() => remove(p.id)} className="text-xs px-2 py-1 rounded-md border border-border text-red-600 hover:bg-background">Delete</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {canManage && (
              <form onSubmit={submit} className="border-t border-border p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-display">{editingId ? `Edit ${editingId}` : "Register patient"}</h4>
                  {editingId && <button type="button" onClick={cancelEdit} className="text-xs text-muted-foreground hover:text-foreground">Cancel</button>}
                </div>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Full name" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                <div className="grid grid-cols-2 gap-2">
                  <input required type="date" value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} className="rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                  <select value={form.sex} onChange={e => setForm({...form, sex: e.target.value as Patient["sex"]})} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
                    <option>F</option><option>M</option><option>X</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input value={form.bloodType} onChange={e => setForm({...form, bloodType: e.target.value})} placeholder="Blood type" className="rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                  <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="Phone" className="rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                </div>
                <input value={form.allergies.join(", ")} onChange={e => setForm({...form, allergies: e.target.value.split(",").map(s => s.trim()).filter(Boolean)})} placeholder="Allergies (comma sep.)" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                <input value={form.conditions.join(", ")} onChange={e => setForm({...form, conditions: e.target.value.split(",").map(s => s.trim()).filter(Boolean)})} placeholder="Conditions (comma sep.)" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                <input value={form.insurance ?? ""} onChange={e => setForm({...form, insurance: e.target.value})} placeholder="Insurance" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                <button className="btn-primary hover:btn-primary-hover w-full">{editingId ? "Save changes" : "Register"}</button>
              </form>
            )}
          </div>

          {selected && (
            <div className="rounded-2xl border border-border bg-card">
              <div className="px-6 py-5 border-b border-border flex items-start justify-between">
                <div>
                  <h2 className="font-display text-2xl text-foreground">{selected.name}</h2>
                  <p className="text-xs font-mono text-muted-foreground">{selected.id} · DOB {selected.dob} · {selected.sex} · {selected.bloodType}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-3 py-1 rounded-full bg-paper border border-border">{selected.insurance ?? "Self-pay"}</span>
                  {canManage && <button onClick={() => startEdit(selected)} className="text-xs px-3 py-1 rounded-full border border-border hover:bg-paper">Edit</button>}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-6 px-6 py-5 border-b border-border text-sm">
                <div><p className="eyebrow">Allergies</p><p className="mt-1 text-foreground">{selected.allergies.length ? selected.allergies.join(", ") : "None recorded"}</p></div>
                <div><p className="eyebrow">Conditions</p><p className="mt-1 text-foreground">{selected.conditions.length ? selected.conditions.join(", ") : "None recorded"}</p></div>
                <div><p className="eyebrow">Phone</p><p className="mt-1 text-foreground">{selected.phone}</p></div>
              </div>
              <Section title="Appointments" rows={appointments.filter(a => a.patient === selected.name).map(a => `${a.id} · ${a.department} · ${new Date(a.date).toLocaleDateString()} · ${a.status}`)}/>
              <Section title="Prescriptions" rows={prescriptions.filter(r => r.patient === selected.name).map(r => `${r.id} · ${r.medication} · ${r.status}`)}/>
              <Section title="Lab orders" rows={labOrders.filter(l => l.patient === selected.name).map(l => `${l.id} · ${l.test} · ${l.status}${l.result ? ` — ${l.result}` : ""}`)}/>
            </div>
          )}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

function Section({ title, rows }: { title: string; rows: string[] }) {
  return (
    <div className="px-6 py-5 border-b border-border last:border-b-0">
      <p className="eyebrow">{title}</p>
      {rows.length === 0
        ? <p className="text-sm text-muted-foreground mt-2">No records.</p>
        : <ul className="mt-2 space-y-1 text-sm text-foreground font-mono">{rows.map((r,i) => <li key={i}>{r}</li>)}</ul>}
    </div>
  );
}
