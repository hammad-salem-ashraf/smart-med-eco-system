import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { DEMO_ACCOUNTS, ROLES, login, getSession, type Role } from "@/lib/demo-auth";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Mediqore" },
      { name: "description", content: "Sign in to Mediqore. Role-based access routes you to the right workspace." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const existing = getSession();
    if (existing) navigate({ to: "/dashboards", search: { role: existing.role } });
  }, [navigate]);

  function fill(role: Role) {
    setEmail(DEMO_ACCOUNTS[role].email);
    setPassword(DEMO_ACCOUNTS[role].password);
    setError(null);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const session = login(email, password);
    if (!session) {
      setError("Those credentials don't match a demo account.");
      return;
    }
    navigate({ to: "/dashboards", search: { role: session.role } });
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <section className="container-page py-16 flex-1">
        <div className="grid lg:grid-cols-12 gap-12">
          {/* Form */}
          <div className="lg:col-span-5">
            <p className="eyebrow">Secure sign in</p>
            <h1 className="mt-4 text-4xl md:text-5xl text-foreground">Welcome back.</h1>
            <p className="mt-3 text-muted-foreground">
              Sign in with your role credentials. You'll be routed to the workspace built for your team.
            </p>

            <form onSubmit={submit} className="mt-8 space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full rounded-lg border border-border bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="you@hospital.org"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-border bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <p className="text-sm text-destructive border-l-2 border-destructive pl-3">{error}</p>
              )}

              <button type="submit" className="btn-primary hover:btn-primary-hover w-full justify-center">
                Sign in →
              </button>

              <p className="text-xs text-muted-foreground text-center">
                Don't have an account? <Link to="/" className="text-brand underline-offset-4 hover:underline">Request a demo</Link>
              </p>
            </form>
          </div>

          {/* Role picker / demo accounts */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-border bg-card p-8 shadow-[var(--shadow-card)]">
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="eyebrow">Demo accounts</p>
                  <h2 className="mt-2 font-display text-xl text-foreground">Try any role in one click</h2>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Password · demo1234</span>
              </div>

              <p className="mt-3 text-sm text-muted-foreground">
                These are mock credentials for the static UI preview. Pick a role to autofill the form, then sign in to land on the matching workspace.
              </p>

              <div className="mt-6 grid sm:grid-cols-2 gap-3">
                {ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => fill(role)}
                    className="group text-left rounded-xl border border-border p-4 hover:border-brand hover:bg-paper transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base text-foreground">{role}</span>
                      <span className="font-mono text-[10px] text-muted-foreground group-hover:text-brand">USE →</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground font-mono">{DEMO_ACCOUNTS[role].email}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
