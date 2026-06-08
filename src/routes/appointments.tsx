import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getSession, type Session } from "@/lib/demo-auth";
import { actions, useStore, type Appointment } from "@/lib/demo-store";

export const Route = createFileRoute("/appointments")({
  head: () => ({ meta: [{ title: "Appointments — Mediqore" }] }),
  component: AppointmentsPage,
});

const STATUSES: Appointment["status"][] = ["Requested", "Confirmed", "Completed", "Cancelled"];

function AppointmentsPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const { appointments } = useStore();
  const [form, setForm] = useState({ doctor: "Dr. Hannah Reeves", department: "Cardiology", date: "", reason: "" });

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    setSession(s);
  }, [navigate]);

  if (!session) return null;
  const isPatient = session.role === "Patient";
  const isDoctor = session.role === "Doctor";
  const mine = isPatient
    ? appointments.filter(a => a.patient === session.name)
    : isDoctor ? appointments.filter(a => a.doctor === session.name) : appointments;

  function book(e: React.FormEvent) {
    e.preventDefault();
    if (!form.date) return;
    actions.addAppointment({
      patient: session!.name, doctor: form.doctor, department: form.department,
      date: new Date(form.date).toISOString(), reason: form.reason || "Consultation",
    });
    setForm({ ...form, date: "", reason: "" });
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="container-page py-16">
        <p className="eyebrow">Appointments</p>
        <h1 className="mt-4 text-5xl text-foreground">Schedule & care visits</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">
          {isPatient ? "Book a visit and track its status." : isDoctor ? "Manage incoming requests in your queue." : "Network-wide appointment activity."}
        </p>

        <div className="mt-10 grid lg:grid-cols-3 gap-6">
          {isPatient && (
            <form onSubmit={book} className="rounded-2xl border border-border bg-card p-6 space-y-3">
              <h3 className="font-display text-xl">Book a visit</h3>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground">Doctor
                <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" value={form.doctor} onChange={e => setForm({...form, doctor: e.target.value})}>
                  <option>Dr. Hannah Reeves</option><option>Dr. Patel</option><option>Dr. Lim</option>
                </select>
              </label>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground">Department
                <select className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" value={form.department} onChange={e => setForm({...form, department: e.target.value})}>
                  <option>Cardiology</option><option>GP</option><option>Pediatrics</option><option>Endocrinology</option>
                </select>
              </label>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground">Date & time
                <input type="datetime-local" required className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" value={form.date} onChange={e => setForm({...form, date: e.target.value})}/>
              </label>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground">Reason
                <input className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} placeholder="Brief note"/>
              </label>
              <button className="btn-primary hover:btn-primary-hover w-full">Request appointment</button>
            </form>
          )}

          <div className={`${isPatient ? "lg:col-span-2" : "lg:col-span-3"} rounded-2xl border border-border bg-card`}>
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h3 className="font-display text-xl">{isPatient ? "Your appointments" : "Schedule"}</h3>
              <span className="font-mono text-xs text-muted-foreground">{mine.length} total</span>
            </div>
            <ul className="divide-y divide-border">
              {mine.length === 0 && <li className="p-6 text-sm text-muted-foreground">Nothing scheduled yet.</li>}
              {mine.map(a => (
                <li key={a.id} className="p-5 flex flex-wrap items-center gap-4">
                  <span className="font-mono text-xs text-brand w-20">{a.id}</span>
                  <div className="flex-1 min-w-[200px]">
                    <p className="text-foreground">{isPatient ? a.doctor : a.patient} · <span className="text-muted-foreground">{a.department}</span></p>
                    <p className="text-xs text-muted-foreground mt-0.5">{new Date(a.date).toLocaleString()} — {a.reason}</p>
                  </div>
                  {(isDoctor || session.role === "Admin" || session.role === "Nurse") ? (
                    <select value={a.status} onChange={e => actions.setAppointmentStatus(a.id, e.target.value as Appointment["status"])}
                      className="rounded-full border border-border bg-paper px-3 py-1 text-xs">
                      {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  ) : (
                    <span className="text-xs px-3 py-1 rounded-full bg-paper border border-border">{a.status}</span>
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
