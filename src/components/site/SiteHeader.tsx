import { Link } from "@tanstack/react-router";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-primary-foreground font-display text-sm">M</span>
          <span className="font-display text-lg">Mediqore</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="/#platform" className="hover:text-foreground transition-colors">Platform</a>
          <a href="/#roles" className="hover:text-foreground transition-colors">Roles</a>
          <a href="/#workflow" className="hover:text-foreground transition-colors">Workflow</a>
          <Link to="/dashboards" className="hover:text-foreground transition-colors">Dashboards</Link>
        </nav>
        <div className="flex items-center gap-2">
          <a href="#" className="btn-ghost hidden sm:inline-flex">Sign in</a>
          <a href="#" className="btn-primary hover:btn-primary-hover">Request demo</a>
        </div>
      </div>
    </header>
  );
}
