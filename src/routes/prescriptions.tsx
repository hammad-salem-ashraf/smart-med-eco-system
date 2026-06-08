import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getSession, type Session } from "@/lib/demo-auth";
import { actions, useStore, type Prescription } from "@/lib/demo-store";

export const Route = createFileRoute("/prescriptions")({
  head: () => ({ meta: [{ title: "Prescriptions — Mediqore" }] }),
  component: RxPage,
});

const NEXT: Record<Prescription["status"], Prescription["status"] | null> = {
  "Pending": "Dispensed", "Dispensed": "Picked up", "Picked up": null,
};

function RxPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const { prescriptions } = useStore();
  const [form, setForm] = useState({ patient: "Sarah Mendel", medication: "", dosage: "" });

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    setSession(s);
  }, [navigate]);
  if (!session) return null;

  const isDoctor = session.role === "Doctor";
  const isPharm = session.role === "Pharmacist";
  const isPatient = session.role === "Patient";
  const list = isPatient ? prescriptions.filter(p => p.patient === session.name)
            : isDoctor ? prescriptions.filter(p => p.doctor === session.name)
            : prescriptions;

  function write(e: React.FormEvent) {
    e.preventDefault();
    if (!form.medication) return;
    actions.addPrescription({ patient: form.patient, doctor: session!.name, medication: form.medication, dosage: form.dosage || "As directed" });
    setForm({ ...form, medication: "", dosage: "" });
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="container-page py-16">
        <p className="eyebrow">Prescriptions</p>
        <h1 className="mt-4 text-5xl text-foreground">Tokenized e-prescriptions</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">
          {isDoctor && "Write a prescription — it streams to the pharmacy queue instantly."}
          {isPharm && "Dispense queued prescriptions and mark them ready for pickup."}
          {isPatient && "Track your active prescriptions and pickup status."}
        </p>

        <div className="mt-10 grid lg:grid-cols-3 gap-6">
          {isDoctor && (
            <form onSubmit={write} className="rounded-2xl border border-border bg-card p-6 space-y-3">
              <h3 className="font-display text-xl">New prescription</h3>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground">Patient
                <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" value={form.patient} onChange={e => setForm({...form, patient: e.target.value})}>
                  <option>Sarah Mendel</option><option>M. Garrison</option><option>P. Adeyemi</option><option>R. Suzuki</option>
                </select>
              </label>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground">Medication
                <input required className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" value={form.medication} onChange={e => setForm({...form, medication: e.target.value})} placeholder="e.g. Lisinopril"/>
              </label>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground">Dosage & duration
                <input className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" value={form.dosage} onChange={e => setForm({...form, dosage: e.target.value})} placeholder="10mg · 1x daily · 30d"/>
              </label>
              <button className="btn-primary hover:btn-primary-hover w-full">Issue prescription</button>
            </form>
          )}

          <div className={`${isDoctor ? "lg:col-span-2" : "lg:col-span-3"} rounded-2xl border border-border bg-card`}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h3 className="font-display text-xl">{isPharm ? "Pharmacy queue" : isPatient ? "Your prescriptions" : "Issued"}</h3>
              <span className="font-mono text-xs text-muted-foreground">{list.length} total</span>
            </div>
            <ul className="divide-y divide-border">
              {list.length === 0 && <li className="p-6 text-sm text-muted-foreground">No prescriptions yet.</li>}
              {list.map(p => {
                const next = NEXT[p.status];
                return (
                  <li key={p.id} className="p-5 flex flex-wrap items-center gap-4">
                    <span className="font-mono text-xs text-brand w-20">{p.id}</span>
                    <div className="flex-1 min-w-[220px]">
                      <p className="text-foreground">{p.medication} · <span className="text-muted-foreground">{p.dosage}</span></p>
                      <p className="text-xs text-muted-foreground mt-0.5">{p.patient} — {p.doctor}</p>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full bg-paper border border-border">{p.status}</span>
                    {isPharm && next && (
                      <button onClick={() => actions.setPrescriptionStatus(p.id, next)} className="btn-ghost text-xs">
                        Mark {next} →
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
