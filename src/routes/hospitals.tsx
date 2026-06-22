import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getSession, type Session } from "@/lib/demo-auth";
import { actions, useStore, type Hospital } from "@/lib/demo-store";

export const Route = createFileRoute("/hospitals")({
  head: () => ({ meta: [{ title: "Hospitals — Mediqore" }] }),
  component: HospitalsPage,
});

const STATUSES: Hospital["status"][] = ["Operational", "High load", "Diversion"];

function HospitalsPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const { hospitals, staff, patients, appointments } = useStore();

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    setSession(s);
  }, [navigate]);

  if (!session) return null;
  const canManage = session.role === "Admin";
  const totalBeds = hospitals.reduce((a,h) => a + h.beds, 0);
  const avgOcc = Math.round(hospitals.reduce((a,h) => a + h.occupancy, 0) / hospitals.length);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="container-page py-16">
        <p className="eyebrow">Network</p>
        <h1 className="mt-4 text-5xl text-foreground">Hospital branches</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">Multi-site operations across the Mediqore network.</p>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat label="Branches" value={String(hospitals.length)} />
          <Stat label="Total beds" value={totalBeds.toLocaleString()} />
          <Stat label="Avg. occupancy" value={`${avgOcc}%`} />
          <Stat label="Active staff" value={String(staff.length)} />
        </div>

        <div className="mt-8 grid lg:grid-cols-2 gap-4">
          {hospitals.map(h => {
            const occColor = h.occupancy > 90 ? "bg-red-500" : h.occupancy > 75 ? "bg-amber-500" : "bg-emerald-500";
            const hospitalStaff = staff.filter(s => s.hospital === h.name).length;
            return (
              <div key={h.id} className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-2xl text-foreground">{h.name}</h3>
                    <p className="text-xs font-mono text-muted-foreground mt-0.5">{h.id} · {h.city}</p>
                  </div>
                  {canManage ? (
                    <select value={h.status} onChange={e => actions.setHospitalStatus(h.id, e.target.value as Hospital["status"])}
                      className="rounded-full border border-border bg-paper px-3 py-1 text-xs">
                      {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  ) : <span className="text-xs px-3 py-1 rounded-full bg-paper border border-border">{h.status}</span>}
                </div>
                <div className="mt-5">
                  <div className="flex justify-between text-xs text-muted-foreground"><span>Occupancy</span><span className="font-mono">{h.occupancy}%</span></div>
                  <div className="mt-1.5 h-2 rounded-full bg-paper overflow-hidden">
                    <div className={`h-full ${occColor}`} style={{ width: `${h.occupancy}%` }} />
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
                  <div><p className="eyebrow">Beds</p><p className="font-display text-lg mt-1">{h.beds}</p></div>
                  <div><p className="eyebrow">Staff</p><p className="font-display text-lg mt-1">{hospitalStaff}</p></div>
                  <div><p className="eyebrow">Patients</p><p className="font-display text-lg mt-1">{patients.length}</p></div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-card p-6">
          <h3 className="font-display text-xl">Today across the network</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {appointments.length} appointments scheduled · {staff.filter(s => s.status === "On duty").length} staff on duty.
          </p>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="eyebrow">{label}</p>
      <p className="font-display text-3xl text-foreground mt-2">{value}</p>
    </div>
  );
}
