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

function PatientsPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const { patients, appointments, prescriptions, labOrders } = useStore();
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Patient, "id">>({
    name: "", dob: "", sex: "F", bloodType: "A+", phone: "", allergies: [], conditions: [], insurance: "",
  });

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

  function addPatient(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.dob) return;
    actions.addPatient(form);
    setForm({ name: "", dob: "", sex: "F", bloodType: "A+", phone: "", allergies: [], conditions: [], insurance: "" });
  }

  if (!session) return null;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="container-page py-16">
        <p className="eyebrow">Patients</p>
        <h1 className="mt-4 text-5xl text-foreground">Patient registry</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">Search, register and review unified patient records.</p>

        <div className="mt-10 grid lg:grid-cols-[1fr_2fr] gap-6">
          <div className="rounded-2xl border border-border bg-card">
            <div className="border-b border-border px-5 py-4 space-y-3">
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name or ID"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
              <p className="text-xs text-muted-foreground font-mono">{filtered.length} records</p>
            </div>
            <ul className="max-h-[480px] overflow-auto divide-y divide-border">
              {filtered.map(p => (
                <li key={p.id}>
                  <button onClick={() => setSelectedId(p.id)}
                    className={`w-full text-left px-5 py-3 hover:bg-paper ${selected?.id === p.id ? "bg-paper" : ""}`}>
                    <p className="text-foreground">{p.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{p.id} · {p.sex} · {p.bloodType}</p>
                  </button>
                </li>
              ))}
            </ul>
            {session.role === "Admin" || session.role === "Nurse" ? (
              <form onSubmit={addPatient} className="border-t border-border p-5 space-y-2">
                <h4 className="font-display">Register patient</h4>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Full name" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                <div className="grid grid-cols-2 gap-2">
                  <input required type="date" value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} className="rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                  <select value={form.sex} onChange={e => setForm({...form, sex: e.target.value as Patient["sex"]})} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
                    <option>F</option><option>M</option><option>X</option>
                  </select>
                </div>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="Phone" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                <input value={form.insurance ?? ""} onChange={e => setForm({...form, insurance: e.target.value})} placeholder="Insurance" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                <button className="btn-primary hover:btn-primary-hover w-full">Register</button>
              </form>
            ) : null}
          </div>

          {selected && (
            <div className="rounded-2xl border border-border bg-card">
              <div className="px-6 py-5 border-b border-border flex items-start justify-between">
                <div>
                  <h2 className="font-display text-2xl text-foreground">{selected.name}</h2>
                  <p className="text-xs font-mono text-muted-foreground">{selected.id} · DOB {selected.dob} · {selected.sex} · {selected.bloodType}</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-paper border border-border">{selected.insurance ?? "Self-pay"}</span>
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
