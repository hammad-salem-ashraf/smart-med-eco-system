import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ROLES, getSession, type Role } from "@/lib/demo-auth";

type Search = { role?: Role };

export const Route = createFileRoute("/dashboards")({
  head: () => ({
    meta: [
      { title: "Role Dashboards — Mediqore" },
      { name: "description", content: "Preview the operating surfaces for doctors, nurses, pharmacists, lab technicians and patients." },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): Search => {
    const r = search.role;
    return ROLES.includes(r as Role) ? { role: r as Role } : {};
  },
  component: Dashboards,
});

function Dashboards() {
  const navigate = useNavigate();
  const { role: searchRole } = Route.useSearch();
  const [role, setRoleState] = useState<Role>(searchRole ?? "Doctor");
  const [authedRole, setAuthedRole] = useState<Role | null>(null);

  // Hydrate from session on mount, then redirect unauthenticated users to /login.
  useEffect(() => {
    const session = getSession();
    if (!session) {
      navigate({ to: "/login" });
      return;
    }
    setAuthedRole(session.role);
    // If no role in URL, default the workspace to the signed-in user's role.
    if (!searchRole) {
      setRoleState(session.role);
      navigate({ to: "/dashboards", search: { role: session.role }, replace: true });
    }
  }, [navigate, searchRole]);

  function selectRole(r: Role) {
    setRoleState(r);
    navigate({ to: "/dashboards", search: { role: r }, replace: true });
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="container-page py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{authedRole ? `Signed in · ${authedRole}` : "Demo dashboards"}</p>
            <h1 className="mt-4 text-5xl md:text-6xl text-foreground max-w-3xl">Your {role.toLowerCase()} workspace.</h1>
            <p className="mt-4 max-w-2xl text-muted-foreground">
              {authedRole && authedRole !== role
                ? `You're signed in as ${authedRole}, previewing the ${role} surface.`
                : "Switch between roles to see how the same patient record is presented to different members of the care team."}
            </p>
          </div>
          <Link to="/login" className="btn-ghost">Switch account →</Link>
        </div>

        <div className="mt-10 flex flex-wrap gap-2 border-b border-border pb-4">
          {ROLES.map((t) => (
            <button
              key={t}
              onClick={() => selectRole(t)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                role === t ? "bg-ink text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mt-8">
          <DashboardMock role={role} />
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

function DashboardMock({ role }: { role: Role }) {
  return (
    <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-6 py-3 bg-paper/60">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{role} workspace</span>
        </div>
        <span className="font-mono text-xs text-muted-foreground">Mediqore · St. Mary's General</span>
      </div>

      <div className="grid lg:grid-cols-12 min-h-[560px]">
        <aside className="lg:col-span-3 border-r border-border p-6 bg-paper/30">
          <p className="eyebrow mb-4">Navigation</p>
          <ul className="space-y-1 text-sm">
            {navFor(role).map((n, i) => (
              <li
                key={n}
                className={`px-3 py-2 rounded-md ${i === 0 ? "bg-ink text-primary-foreground" : "text-muted-foreground hover:bg-paper"}`}
              >
                {n}
              </li>
            ))}
          </ul>
        </aside>

        <main className="lg:col-span-9 p-8">
          <RoleContent role={role} />
        </main>
      </div>
    </div>
  );
}

function navFor(role: Role): string[] {
  const map: Record<Role, string[]> = {
    Doctor: ["Patient queue", "Diagnoses", "Prescriptions", "Lab requests", "Telemedicine", "Referrals"],
    Nurse: ["Assigned patients", "Vitals", "Medications", "Ward rounds", "Shift handover"],
    Pharmacist: ["Prescription queue", "Inventory", "Batches & expiry", "Interactions", "Suppliers"],
    Lab: ["Test requests", "Sample tracking", "Results upload", "Equipment", "Reports"],
    Patient: ["Appointments", "Medical records", "Prescriptions", "Lab results", "Billing"],
    Admin: ["Hospitals", "Staff", "Departments", "Pharmacies", "Analytics", "Audit logs"],
  };
  return map[role];
}

function RoleContent({ role }: { role: Role }) {
  const stats: Record<Role, [string, string][]> = {
    Doctor: [["12", "In queue"], ["38", "Seen today"], ["4", "Pending labs"], ["2", "Tele consults"]],
    Nurse: [["8", "Assigned"], ["3", "Critical"], ["24", "Vitals logged"], ["6", "Meds due"]],
    Pharmacist: [["42", "Prescriptions"], ["1,284", "SKUs"], ["7", "Expiring soon"], ["3", "Stockouts"]],
    Lab: [["19", "Pending tests"], ["54", "Samples"], ["32", "Reports today"], ["98%", "QC pass"]],
    Patient: [["2", "Upcoming"], ["5", "Active Rx"], ["1", "Lab pending"], ["$240", "Balance"]],
    Admin: [["3", "Hospitals"], ["412", "Staff"], ["18,640", "Patients"], ["$2.4M", "MRR"]],
  };

  return (
    <div>
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back,</p>
          <h2 className="font-display text-3xl text-foreground mt-1">{greetingFor(role)}</h2>
        </div>
        <button className="btn-primary hover:btn-primary-hover">{ctaFor(role)}</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats[role].map(([n, l]) => (
          <div key={l} className="rounded-xl border border-border p-5 bg-paper/40">
            <p className="font-display text-3xl text-foreground">{n}</p>
            <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">{l}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg">{listTitle(role)}</h3>
            <span className="font-mono text-xs text-muted-foreground">Live</span>
          </div>
          <ul className="divide-y divide-border">
            {listRows(role).map((row, i) => (
              <li key={i} className="py-3 flex items-center justify-between gap-4 text-sm">
                <span className="font-mono text-xs text-brand w-10">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 text-foreground">{row.title}</span>
                <span className="text-muted-foreground hidden sm:inline">{row.meta}</span>
                <span className="text-xs px-2 py-1 rounded-full bg-paper border border-border">{row.tag}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border p-6 bg-gradient-to-br from-ink to-ink-soft text-primary-foreground">
          <p className="font-mono text-[10px] tracking-widest text-white/60 uppercase">Quick action</p>
          <h3 className="font-display text-xl mt-2">{quickFor(role)}</h3>
          <p className="text-sm text-white/70 mt-2">One tap to keep the floor moving.</p>
          <button className="mt-6 inline-flex items-center gap-2 rounded-full bg-white text-ink px-4 py-2 text-sm font-medium">
            Open →
          </button>
        </div>
      </div>
    </div>
  );
}

function greetingFor(r: Role) {
  return {
    Doctor: "Dr. Hannah Reeves",
    Nurse: "Nurse James Okafor",
    Pharmacist: "Pharm. Lina Cho",
    Lab: "Tech. Mateo Alvarez",
    Patient: "Sarah Mendel",
    Admin: "Admin Console",
  }[r];
}
function ctaFor(r: Role) {
  return { Doctor: "Start consultation", Nurse: "Log vitals", Pharmacist: "Dispense next", Lab: "Upload result", Patient: "Book appointment", Admin: "Add hospital" }[r];
}
function quickFor(r: Role) {
  return { Doctor: "New prescription", Nurse: "Emergency response", Pharmacist: "Scan barcode", Lab: "New sample", Patient: "Reserve medicine", Admin: "Invite staff" }[r];
}
function listTitle(r: Role) {
  return { Doctor: "Patient queue", Nurse: "Assigned patients", Pharmacist: "Prescription queue", Lab: "Pending samples", Patient: "Recent activity", Admin: "Network activity" }[r];
}
function listRows(r: Role) {
  const base = [
    { title: "M. Garrison · 42 · Cardiology", meta: "Room 204", tag: "Urgent" },
    { title: "P. Adeyemi · 28 · GP", meta: "Walk-in", tag: "Routine" },
    { title: "R. Suzuki · 67 · Endocrinology", meta: "Follow-up", tag: "Scheduled" },
    { title: "L. Bianchi · 9 · Pediatrics", meta: "Room 112", tag: "Routine" },
    { title: "J. Okafor · 51 · Oncology", meta: "Telemedicine", tag: "Tele" },
  ];
  if (r === "Pharmacist")
    return [
      { title: "Rx #20419 · Amoxicillin 500mg", meta: "Dr. Reeves", tag: "Ready" },
      { title: "Rx #20420 · Metformin 850mg", meta: "Dr. Patel", tag: "Hold" },
      { title: "Rx #20421 · Salbutamol inhaler", meta: "Dr. Lim", tag: "Ready" },
      { title: "Rx #20422 · Atorvastatin 20mg", meta: "Dr. Reeves", tag: "Verify" },
      { title: "Rx #20423 · Insulin glargine", meta: "Dr. Patel", tag: "Cold" },
    ];
  if (r === "Lab")
    return [
      { title: "S-7740 · CBC + Differential", meta: "M. Garrison", tag: "Running" },
      { title: "S-7741 · Lipid panel", meta: "R. Suzuki", tag: "Queued" },
      { title: "S-7742 · HbA1c", meta: "P. Adeyemi", tag: "Done" },
      { title: "S-7743 · TSH", meta: "L. Bianchi", tag: "Queued" },
      { title: "S-7744 · Urinalysis", meta: "J. Okafor", tag: "Running" },
    ];
  if (r === "Patient")
    return [
      { title: "Cardiology consult · Dr. Reeves", meta: "Tue 10:30", tag: "Confirmed" },
      { title: "Prescription · Atorvastatin 20mg", meta: "Pickup ready", tag: "Rx" },
      { title: "Lab results · Lipid panel", meta: "View report", tag: "New" },
      { title: "Invoice #44210", meta: "$240 due", tag: "Billing" },
      { title: "Vaccination reminder", meta: "Influenza", tag: "Reminder" },
    ];
  if (r === "Admin")
    return [
      { title: "St. Mary's General · 312 staff", meta: "Online", tag: "Active" },
      { title: "Bayview Clinic · 64 staff", meta: "Online", tag: "Active" },
      { title: "Northside Specialty · 36 staff", meta: "Maintenance", tag: "Alert" },
      { title: "Pharmacy approval · GreenLeaf Pharma", meta: "Pending", tag: "Review" },
      { title: "Audit · Privileged access", meta: "12 events", tag: "Audit" },
    ];
  return base;
}
