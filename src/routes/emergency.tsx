import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getSession, type Session } from "@/lib/demo-auth";
import { actions, useStore, type AmbulanceCall } from "@/lib/demo-store";

export const Route = createFileRoute("/emergency")({
  head: () => ({ meta: [{ title: "Emergency & Ambulance — Mediqore" }] }),
  component: EmergencyPage,
});

const STATUSES: AmbulanceCall["status"][] = ["Dispatched", "En route", "On scene", "Transporting", "Arrived"];
const SEVERITY = ["Critical", "Urgent", "Stable"] as const;

function EmergencyPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const { ambulance } = useStore();
  const [form, setForm] = useState({ patient: "", location: "", severity: "Urgent" as AmbulanceCall["severity"], unit: "Unit 4" });

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    setSession(s);
  }, [navigate]);

  if (!session) return null;
  const canDispatch = session.role === "Admin" || session.role === "Nurse" || session.role === "Doctor";

  function dispatch(e: React.FormEvent) {
    e.preventDefault();
    if (!form.patient || !form.location) return;
    actions.dispatchAmbulance(form);
    setForm({ ...form, patient: "", location: "" });
  }

  const active = ambulance.filter(a => a.status !== "Arrived");
  const arrived = ambulance.filter(a => a.status === "Arrived");

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="container-page py-16">
        <p className="eyebrow">Emergency · Ambulance</p>
        <h1 className="mt-4 text-5xl text-foreground">Dispatch & ER queue</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">Coordinate ambulance units, severity triage and incoming hospital arrivals.</p>

        <div className="mt-10 grid lg:grid-cols-[2fr_1fr] gap-6">
          <div className="rounded-2xl border border-border bg-card">
            <div className="border-b border-border px-6 py-4 flex items-center justify-between">
              <h3 className="font-display text-xl">Active units</h3>
              <span className="font-mono text-xs text-muted-foreground">{active.length} active · {arrived.length} arrived today</span>
            </div>
            <ul className="divide-y divide-border">
              {active.length === 0 && <li className="p-6 text-sm text-muted-foreground">No active dispatches.</li>}
              {active.map(c => (
                <li key={c.id} className="p-5 flex flex-wrap items-center gap-4">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase tracking-widest border ${
                    c.severity === "Critical" ? "border-red-500/40 text-red-600 bg-red-50" :
                    c.severity === "Urgent"   ? "border-amber-500/40 text-amber-700 bg-amber-50" :
                                                 "border-border text-muted-foreground bg-paper"
                  }`}>{c.severity}</span>
                  <span className="font-mono text-xs text-brand w-20">{c.id}</span>
                  <div className="flex-1 min-w-[200px]">
                    <p className="text-foreground">{c.patient} · <span className="text-muted-foreground">{c.unit}</span></p>
                    <p className="text-xs text-muted-foreground mt-0.5">{c.location} — called {new Date(c.calledAt).toLocaleTimeString()}</p>
                  </div>
                  {canDispatch ? (
                    <select value={c.status} onChange={e => actions.setAmbulanceStatus(c.id, e.target.value as AmbulanceCall["status"])}
                      className="rounded-full border border-border bg-paper px-3 py-1 text-xs">
                      {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  ) : <span className="text-xs px-3 py-1 rounded-full bg-paper border border-border">{c.status}</span>}
                </li>
              ))}
            </ul>
          </div>

          {canDispatch && (
            <form onSubmit={dispatch} className="rounded-2xl border border-border bg-card p-6 space-y-3 h-fit">
              <h3 className="font-display text-xl">Dispatch unit</h3>
              <input required value={form.patient} onChange={e => setForm({...form, patient: e.target.value})} placeholder="Patient / caller" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
              <input required value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Pickup location" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
              <select value={form.severity} onChange={e => setForm({...form, severity: e.target.value as AmbulanceCall["severity"]})} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                {SEVERITY.map(s => <option key={s}>{s}</option>)}
              </select>
              <select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                {["Unit 1","Unit 2","Unit 3","Unit 4","Unit 5","Unit 7"].map(u => <option key={u}>{u}</option>)}
              </select>
              <button className="btn-primary hover:btn-primary-hover w-full">Dispatch now</button>
            </form>
          )}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
