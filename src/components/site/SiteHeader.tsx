import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { clearSession, getSession, type Session } from "@/lib/demo-auth";

export function SiteHeader() {
  const navigate = useNavigate();
  const [session, setSessionState] = useState<Session | null>(null);

  useEffect(() => {
    const sync = () => setSessionState(getSession());
    sync();
    window.addEventListener("mediqore:session", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("mediqore:session", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function signOut() {
    clearSession();
    navigate({ to: "/" });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-primary-foreground font-display text-sm">M</span>
          <span className="font-display text-lg">Mediqore</span>
        </Link>
        <nav className="hidden lg:flex items-center gap-5 text-sm text-muted-foreground">
          {session ? (
            <>
              <Link to="/dashboards" className="hover:text-foreground transition-colors">Dashboard</Link>
              <Link to="/patients" className="hover:text-foreground transition-colors">Patients</Link>
              <Link to="/appointments" className="hover:text-foreground transition-colors">Appointments</Link>
              <Link to="/prescriptions" className="hover:text-foreground transition-colors">Rx</Link>
              <Link to="/lab" className="hover:text-foreground transition-colors">Lab</Link>
              <Link to="/pharmacy" className="hover:text-foreground transition-colors">Pharmacy</Link>
              <Link to="/emergency" className="hover:text-foreground transition-colors">Emergency</Link>
              <Link to="/billing" className="hover:text-foreground transition-colors">Billing</Link>
              {session.role === "Admin" && <>
                <Link to="/staff" className="hover:text-foreground transition-colors">Staff</Link>
                <Link to="/hospitals" className="hover:text-foreground transition-colors">Hospitals</Link>
              </>}
            </>
          ) : (
            <>
              <a href="/#platform" className="hover:text-foreground transition-colors">Platform</a>
              <a href="/#roles" className="hover:text-foreground transition-colors">Roles</a>
              <a href="/#workflow" className="hover:text-foreground transition-colors">Workflow</a>
              <Link to="/dashboards" className="hover:text-foreground transition-colors">Dashboards</Link>
            </>
          )}
        </nav>
        <div className="flex items-center gap-2">
          {session ? (
            <>
              <span className="hidden sm:inline text-xs font-mono uppercase tracking-widest text-muted-foreground">
                {session.role}
              </span>
              <button onClick={signOut} className="btn-ghost">Sign out</button>
              <Link to="/dashboards" search={{ role: session.role }} className="btn-primary hover:btn-primary-hover">
                Workspace
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost hidden sm:inline-flex">Sign in</Link>
              <a href="#" className="btn-primary hover:btn-primary-hover">Request demo</a>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
