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
const EMPTY: Omit<Hospital, "id"> = { name: "", city: "", beds: 100, occupancy: 50, status: "Operational" };

function HospitalsPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const { hospitals, staff, patients, appointments } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Hospital, "id">>(EMPTY);

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    setSession(s);
  }, [navigate]);

  if (!session) return null;
  const canManage = session.role === "Admin";
  const totalBeds = hospitals.reduce((a,h) => a + h.beds, 0);
  const avgOcc = hospitals.length ? Math.round(hospitals.reduce((a,h) => a + h.occupancy, 0) / hospitals.length) : 0;

  function startEdit(h: Hospital) {
    setEditingId(h.id);
    const { id: _id, ...rest } = h;
    setForm(rest);
  }
  function cancelEdit() { setEditingId(null); setForm(EMPTY); }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.city) return;
    if (editingId) actions.updateHospital(editingId, form);
    else actions.addHospital(form);
    setEditingId(null);
    setForm(EMPTY);
  }
  function remove(id: string) {
    if (!confirm("Remove this hospital from the network?")) return;
    actions.deleteHospital(id);
    if (editingId === id) cancelEdit();
  }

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

        <div className="mt-8 grid lg:grid-cols-[2fr_1fr] gap-6">
          <div className="grid sm:grid-cols-2 gap-4">
            {hospitals.map(h => {
              const occColor = h.occupancy > 90 ? "bg-red-500" : h.occupancy > 75 ? "bg-amber-500" : "bg-emerald-500";
              const hospitalStaff = staff.filter(s => s.hospital === h.name).length;
              return (
                <div key={h.id} className="rounded-2xl border border-border bg-card p-6">
                  <div className="flex items-start justify-between gap-2">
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
                  {canManage && (
                    <div className="mt-5 flex gap-2 border-t border-border pt-4">
                      <button onClick={() => startEdit(h)} className="text-xs px-3 py-1.5 rounded-md border border-border hover:bg-paper">Edit</button>
                      <button onClick={() => remove(h.id)} className="text-xs px-3 py-1.5 rounded-md border border-border text-red-600 hover:bg-paper">Delete</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {canManage && (
            <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-6 space-y-3 h-fit">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl">{editingId ? `Edit ${editingId}` : "Add hospital"}</h3>
                {editingId && <button type="button" onClick={cancelEdit} className="text-xs text-muted-foreground hover:text-foreground">Cancel</button>}
              </div>
              <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Hospital name" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
              <input required value={form.city} onChange={e => setForm({...form, city: e.target.value})} placeholder="City" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs text-muted-foreground">
                  Beds
                  <input required type="number" min="0" value={form.beds} onChange={e => setForm({...form, beds: parseInt(e.target.value) || 0})} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                </label>
                <label className="text-xs text-muted-foreground">
                  Occupancy %
                  <input required type="number" min="0" max="100" value={form.occupancy} onChange={e => setForm({...form, occupancy: Math.min(100, parseInt(e.target.value) || 0)})} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                </label>
              </div>
              <select value={form.status} onChange={e => setForm({...form, status: e.target.value as Hospital["status"]})} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
              <button className="btn-primary hover:btn-primary-hover w-full">{editingId ? "Save changes" : "Add hospital"}</button>
            </form>
          )}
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
