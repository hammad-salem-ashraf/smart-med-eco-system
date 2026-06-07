import { createFileRoute, Link } from "@tanstack/react-router";
import heroImg from "@/assets/hero-hospital.jpg";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mediqore — A Smart Hospital Management System" },
      { name: "description", content: "Connect hospitals, doctors, pharmacies and patients in a single secure operating system for modern healthcare." },
      { property: "og:title", content: "Mediqore — Smart Hospital Management System" },
      { property: "og:description", content: "One platform for hospitals, clinics, pharmacies and patients." },
    ],
  }),
  component: Index,
});

const roles = [
  { code: "01", title: "Super Admin", body: "Govern multi-hospital networks, approve pharmacies, audit everything." },
  { code: "02", title: "Hospital Admin", body: "Run one hospital end-to-end: departments, staff, wards, reports." },
  { code: "03", title: "Doctor", body: "Patient queue, EMR, prescriptions, lab requests and telemedicine." },
  { code: "04", title: "Nurse", body: "Vitals, medication logs, ward rounds and patient assignments." },
  { code: "05", title: "Receptionist", body: "Registration, scheduling, insurance verification, walk-in queue." },
  { code: "06", title: "Pharmacist", body: "Dispensing, inventory, batches, interactions and supplier management." },
  { code: "07", title: "Lab Technician", body: "Sample tracking, result uploads, signed PDF reports." },
  { code: "08", title: "Accountant", body: "Invoices, claims, payments, revenue analytics and tax reports." },
  { code: "09", title: "External Pharmacy", body: "Join the network, fulfill secure token-based prescriptions." },
  { code: "10", title: "Patient", body: "Bookings, records, prescriptions, lab results, billing — in one place." },
];

const pillars = [
  { k: "Electronic Medical Records", v: "A single longitudinal record per patient — history, allergies, chronic care, visits." },
  { k: "Tokenized Prescriptions", v: "QR-signed digital prescriptions, securely shareable across the pharmacy network." },
  { k: "Pharmacy Marketplace", v: "Internal stock first, external pharmacies second — with price and availability compare." },
  { k: "Laboratory Pipeline", v: "Request, sample, result, report — fully traceable with PDF deliverables." },
  { k: "Billing & Insurance", v: "Invoices, claims and reconciliation with role-aware financial reporting." },
  { k: "Ambulance & Emergency", v: "One-tap emergency requests with dispatch and location-ready architecture." },
];

const flow = [
  "Register / Login",
  "Book appointment",
  "Reception confirms",
  "Doctor diagnoses",
  "Prescription issued",
  "Lab test (if needed)",
  "Results reviewed",
  "Pharmacy dispenses",
  "Bill & insurance",
  "Record archived",
];

function Index() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* Hero */}
      <section className="container-page pt-16 md:pt-24 pb-20">
        <div className="grid lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow">Smart Hospital Management System</p>
            <h1 className="mt-5 text-5xl md:text-7xl leading-[0.95] text-foreground">
              One operating system <br />
              for <em className="text-brand not-italic font-display italic">modern healthcare</em>.
            </h1>
            <p className="mt-6 max-w-xl text-base md:text-lg text-muted-foreground leading-relaxed">
              Mediqore connects hospitals, doctors, laboratories, internal and external pharmacies, and patients into a single secure ecosystem — built for multi-branch networks.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#platform" className="btn-primary hover:btn-primary-hover">Explore the platform</a>
              <Link to="/dashboards" className="btn-ghost">View role dashboards →</Link>
            </div>
            <dl className="mt-12 grid grid-cols-3 gap-6 max-w-md">
              {[["10", "User roles"], ["40+", "Modules"], ["1", "Secure record"]].map(([n, l]) => (
                <div key={l}>
                  <dt className="font-display text-3xl text-foreground">{n}</dt>
                  <dd className="mt-1 text-xs text-muted-foreground uppercase tracking-widest">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5">
            <figure className="relative overflow-hidden rounded-2xl border border-border shadow-[var(--shadow-elevated)]">
              <img src={heroImg} alt="Modern hospital interior" className="w-full h-[520px] object-cover" />
              <figcaption className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-ink/85 to-transparent p-5">
                <p className="font-mono text-[10px] tracking-widest text-white/70 uppercase">Live · Multi-hospital network</p>
                <p className="text-white font-display text-lg mt-1">3 hospitals · 412 staff · 18,640 patients</p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-border bg-paper/60">
        <div className="container-page py-5 flex flex-wrap items-center justify-between gap-4 text-xs font-mono tracking-widest text-muted-foreground uppercase">
          <span>HIPAA aligned</span><span>ISO 27001</span><span>SOC 2 Type II</span>
          <span>End-to-end encryption</span><span>Role-based access</span><span>Full audit trail</span>
        </div>
      </section>

      {/* Pillars */}
      <section id="platform" className="container-page py-24">
        <div className="grid md:grid-cols-12 gap-10 mb-14">
          <div className="md:col-span-5">
            <p className="eyebrow">The platform</p>
            <h2 className="mt-4 text-4xl md:text-5xl text-foreground">Every clinical and operational surface, unified.</h2>
          </div>
          <p className="md:col-span-6 md:col-start-7 text-muted-foreground text-lg leading-relaxed">
            From the front desk to the laboratory to the third-party pharmacy on the corner — Mediqore is the connective tissue that keeps a patient's care continuous, traceable, and safe.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-border rounded-2xl overflow-hidden border border-border">
          {pillars.map((p, i) => (
            <article key={p.k} className="bg-card p-8 hover:bg-paper transition-colors group">
              <p className="font-mono text-xs text-brand">P/{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-4 font-display text-xl text-foreground">{p.k}</h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{p.v}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="bg-ink text-primary-foreground">
        <div className="container-page py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="eyebrow" style={{ color: "color-mix(in oklab, var(--brand-glow) 80%, white)" }}>Ten roles · one system</p>
              <h2 className="mt-4 text-4xl md:text-5xl font-display">Designed for everyone on the floor.</h2>
            </div>
            <Link to="/dashboards" className="btn-ghost" style={{ background: "transparent", color: "white", borderColor: "rgba(255,255,255,0.2)" }}>
              See demo dashboards →
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-px bg-white/10 rounded-2xl overflow-hidden">
            {roles.map((r) => (
              <div key={r.code} className="bg-ink p-6 hover:bg-ink-soft transition-colors">
                <p className="font-mono text-[10px] tracking-widest text-white/50">ROLE / {r.code}</p>
                <h3 className="mt-3 font-display text-lg">{r.title}</h3>
                <p className="mt-2 text-sm text-white/65 leading-relaxed">{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="container-page py-24">
        <div className="grid md:grid-cols-12 gap-10 mb-14">
          <div className="md:col-span-5">
            <p className="eyebrow">Patient journey</p>
            <h2 className="mt-4 text-4xl md:text-5xl text-foreground">From registration to record archive — without seams.</h2>
          </div>
          <p className="md:col-span-6 md:col-start-7 text-muted-foreground text-lg leading-relaxed">
            Each step writes to a single secure record. Doctors, nurses, pharmacists and accountants act on the same source of truth.
          </p>
        </div>

        <ol className="grid sm:grid-cols-2 lg:grid-cols-5 gap-px bg-border rounded-2xl overflow-hidden border border-border">
          {flow.map((step, i) => (
            <li key={step} className="bg-card p-6">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-brand">{String(i + 1).padStart(2, "0")}</span>
                <span className="h-px flex-1 bg-border" />
              </div>
              <p className="mt-4 font-display text-base text-foreground">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* CTA */}
      <section className="container-page pb-24">
        <div className="rounded-3xl border border-border bg-gradient-to-br from-paper to-card p-10 md:p-16 shadow-[var(--shadow-card)]">
          <div className="grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8">
              <p className="eyebrow">Bring it to your hospital</p>
              <h2 className="mt-4 text-4xl md:text-5xl text-foreground">
                Modernize the floor. <em className="font-display italic text-brand">Quietly.</em>
              </h2>
              <p className="mt-4 text-muted-foreground max-w-xl">
                Pilot Mediqore with one department, then scale across your entire network. White-glove onboarding, no disruption to care.
              </p>
            </div>
            <div className="md:col-span-4 flex md:justify-end gap-3">
              <a href="#" className="btn-primary hover:btn-primary-hover">Request a demo</a>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
