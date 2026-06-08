import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getSession, type Session } from "@/lib/demo-auth";
import { actions, useStore, type LabOrder } from "@/lib/demo-store";

export const Route = createFileRoute("/lab")({
  head: () => ({ meta: [{ title: "Lab — Mediqore" }] }),
  component: LabPage,
});

const STATUSES: LabOrder["status"][] = ["Ordered", "Sample taken", "Running", "Reported"];

function LabPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const { labOrders } = useStore();
  const [form, setForm] = useState({ patient: "Sarah Mendel", test: "" });
  const [resultDraft, setResultDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    setSession(s);
  }, [navigate]);
  if (!session) return null;

  const isDoctor = session.role === "Doctor";
  const isLab = session.role === "Lab";
  const isPatient = session.role === "Patient";
  const list = isPatient ? labOrders.filter(o => o.patient === session.name)
            : isDoctor ? labOrders.filter(o => o.doctor === session.name)
            : labOrders;

  function order(e: React.FormEvent) {
    e.preventDefault();
    if (!form.test) return;
    actions.addLabOrder({ patient: form.patient, doctor: session!.name, test: form.test });
    setForm({ ...form, test: "" });
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="container-page py-16">
        <p className="eyebrow">Laboratory</p>
        <h1 className="mt-4 text-5xl text-foreground">Lab requests & results</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">
          {isDoctor && "Order tests and review results as they're reported."}
          {isLab && "Process samples through the workflow and upload results."}
          {isPatient && "Track your tests and read reports as soon as they're ready."}
        </p>

        <div className="mt-10 grid lg:grid-cols-3 gap-6">
          {isDoctor && (
            <form onSubmit={order} className="rounded-2xl border border-border bg-card p-6 space-y-3">
              <h3 className="font-display text-xl">Order a test</h3>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground">Patient
                <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" value={form.patient} onChange={e => setForm({...form, patient: e.target.value})}>
                  <option>Sarah Mendel</option><option>M. Garrison</option><option>P. Adeyemi</option><option>R. Suzuki</option>
                </select>
              </label>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground">Test
                <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" value={form.test} onChange={e => setForm({...form, test: e.target.value})}>
                  <option value="">Select…</option>
                  <option>CBC + Differential</option><option>Lipid panel</option><option>HbA1c</option><option>TSH</option><option>Urinalysis</option><option>Liver function</option>
                </select>
              </label>
              <button className="btn-primary hover:btn-primary-hover w-full">Send to lab</button>
            </form>
          )}

          <div className={`${isDoctor ? "lg:col-span-2" : "lg:col-span-3"} rounded-2xl border border-border bg-card`}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h3 className="font-display text-xl">{isLab ? "Sample workflow" : isPatient ? "Your tests" : "Orders"}</h3>
              <span className="font-mono text-xs text-muted-foreground">{list.length} total</span>
            </div>
            <ul className="divide-y divide-border">
              {list.length === 0 && <li className="p-6 text-sm text-muted-foreground">No orders yet.</li>}
              {list.map(o => (
                <li key={o.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-mono text-xs text-brand w-16">{o.id}</span>
                    <div className="flex-1 min-w-[200px]">
                      <p className="text-foreground">{o.test}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{o.patient} — ordered by {o.doctor}</p>
                    </div>
                    {isLab ? (
                      <select value={o.status} onChange={e => actions.setLabStatus(o.id, e.target.value as LabOrder["status"])}
                        className="rounded-full border border-border bg-paper px-3 py-1 text-xs">
                        {STATUSES.map(s => <option key={s}>{s}</option>)}
                      </select>
                    ) : (
                      <span className="text-xs px-3 py-1 rounded-full bg-paper border border-border">{o.status}</span>
                    )}
                  </div>
                  {o.result && <p className="text-sm text-foreground bg-paper rounded-md px-3 py-2 font-mono">{o.result}</p>}
                  {isLab && o.status !== "Reported" && (
                    <div className="flex gap-2">
                      <input placeholder="Result summary…" value={resultDraft[o.id] ?? ""} onChange={e => setResultDraft({...resultDraft, [o.id]: e.target.value})}
                        className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                      <button onClick={() => { if (resultDraft[o.id]) actions.setLabStatus(o.id, "Reported", resultDraft[o.id]); }} className="btn-primary hover:btn-primary-hover text-xs">Report</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
