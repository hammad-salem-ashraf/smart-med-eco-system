export type Role = "Doctor" | "Nurse" | "Pharmacist" | "Lab" | "Patient" | "Admin";

export const ROLES: Role[] = ["Doctor", "Nurse", "Pharmacist", "Lab", "Patient", "Admin"];

// Demo-only credentials. Replace with real auth when Lovable Cloud is enabled.
export const DEMO_ACCOUNTS: Record<Role, { email: string; password: string; name: string }> = {
  Doctor:     { email: "doctor@mediqore.demo",     password: "demo1234", name: "Dr. Hannah Reeves" },
  Nurse:      { email: "nurse@mediqore.demo",      password: "demo1234", name: "Nurse James Okafor" },
  Pharmacist: { email: "pharmacist@mediqore.demo", password: "demo1234", name: "Pharm. Lina Cho" },
  Lab:        { email: "lab@mediqore.demo",        password: "demo1234", name: "Tech. Mateo Alvarez" },
  Patient:    { email: "patient@mediqore.demo",    password: "demo1234", name: "Sarah Mendel" },
  Admin:      { email: "admin@mediqore.demo",      password: "demo1234", name: "Admin Console" },
};

const KEY = "mediqore.session";

export type Session = { role: Role; name: string; email: string };

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch { return null; }
}

export function setSession(s: Session) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event("mediqore:session"));
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("mediqore:session"));
}

export function login(email: string, password: string): Session | null {
  const entry = (Object.entries(DEMO_ACCOUNTS) as [Role, typeof DEMO_ACCOUNTS[Role]][])
    .find(([, v]) => v.email.toLowerCase() === email.trim().toLowerCase() && v.password === password);
  if (!entry) return null;
  const [role, v] = entry;
  const session: Session = { role, name: v.name, email: v.email };
  setSession(session);
  return session;
}
