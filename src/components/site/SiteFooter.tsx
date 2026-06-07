export function SiteFooter() {
  return (
    <footer className="border-t border-border mt-32">
      <div className="container-page py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-primary-foreground font-display text-sm">M</span>
            <span className="font-display text-lg">Mediqore</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            A unified operating system for modern healthcare networks — hospitals, pharmacies, labs and patients in one secure platform.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-3">Platform</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Hospital OS</li><li>Pharmacy Network</li><li>Laboratories</li><li>Patient Portal</li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3">Company</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>About</li><li>Security</li><li>Contact</li><li>Careers</li>
          </ul>
        </div>
      </div>
      <div className="hairline">
        <div className="container-page py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Mediqore Health Systems. All rights reserved.</p>
          <p className="font-mono tracking-widest">HIPAA · ISO 27001 · SOC 2</p>
        </div>
      </div>
    </footer>
  );
}
