import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getSession, type Session } from "@/lib/demo-auth";
import { actions, useStore } from "@/lib/demo-store";

export const Route = createFileRoute("/billing")({
  head: () => ({ meta: [{ title: "Billing — Mediqore" }] }),
  component: BillingPage,
});

function BillingPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const { invoices } = useStore();

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    setSession(s);
  }, [navigate]);
  if (!session) return null;

  const isPatient = session.role === "Patient";
  const list = isPatient ? invoices.filter(i => i.patient === session.name) : invoices;
  const outstanding = list.filter(i => i.status !== "Paid").reduce((a, b) => a + b.total, 0);
  const paid = list.filter(i => i.status === "Paid").reduce((a, b) => a + b.total, 0);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="container-page py-16">
        <p className="eyebrow">Billing & insurance</p>
        <h1 className="mt-4 text-5xl text-foreground">Invoices and claims</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">
          {isPatient ? "Review charges, file claims, and settle balances." : "Network-wide billing activity and reconciliation."}
        </p>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-4">
          <Stat label="Outstanding" value={`$${outstanding.toLocaleString()}`} />
          <Stat label="Paid" value={`$${paid.toLocaleString()}`} />
          <Stat label="Invoices" value={String(list.length)} />
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <h3 className="font-display text-xl">Invoices</h3>
            <span className="font-mono text-xs text-muted-foreground">Live</span>
          </div>
          <ul className="divide-y divide-border">
            {list.length === 0 && <li className="p-6 text-sm text-muted-foreground">No invoices.</li>}
            {list.map(i => (
              <li key={i.id} className="p-5 flex flex-wrap items-center gap-4">
                <span className="font-mono text-xs text-brand w-24">{i.id}</span>
                <div className="flex-1 min-w-[220px]">
                  <p className="text-foreground">{i.patient}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{i.items.map(x => x.label).join(" · ")}</p>
                </div>
                <span className="font-display text-lg text-foreground">${i.total}</span>
                <span className={`text-xs px-3 py-1 rounded-full border ${i.status === "Paid" ? "bg-emerald-50 border-emerald-200 text-emerald-700" : i.status === "Insurance pending" ? "bg-paper border-border" : "bg-amber-50 border-amber-200 text-amber-700"}`}>
                  {i.status}
                </span>
                {i.status !== "Paid" && (
                  <div className="flex gap-2">
                    {i.status !== "Insurance pending" && (
                      <button onClick={() => actions.claimInsurance(i.id)} className="btn-ghost text-xs">File claim</button>
                    )}
                    <button onClick={() => actions.payInvoice(i.id)} className="btn-primary hover:btn-primary-hover text-xs">Pay</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="font-display text-3xl text-foreground">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
    </div>
  );
}
