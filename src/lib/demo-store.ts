// Shared mock data store for Mediqore demo. Persists to localStorage.
import { useEffect, useState } from "react";

export type Appointment = {
  id: string;
  patient: string;
  doctor: string;
  department: string;
  date: string; // ISO
  status: "Requested" | "Confirmed" | "Completed" | "Cancelled";
  reason: string;
};

export type Prescription = {
  id: string;
  patient: string;
  doctor: string;
  medication: string;
  dosage: string;
  status: "Pending" | "Dispensed" | "Picked up";
  issuedAt: string;
};

export type LabOrder = {
  id: string;
  patient: string;
  doctor: string;
  test: string;
  status: "Ordered" | "Sample taken" | "Running" | "Reported";
  result?: string;
  orderedAt: string;
};

export type Invoice = {
  id: string;
  patient: string;
  items: { label: string; amount: number }[];
  total: number;
  status: "Unpaid" | "Insurance pending" | "Paid";
  issuedAt: string;
};

type Store = {
  appointments: Appointment[];
  prescriptions: Prescription[];
  labOrders: LabOrder[];
  invoices: Invoice[];
};

const KEY = "mediqore.store.v1";

const seed: Store = {
  appointments: [
    { id: "A-1001", patient: "Sarah Mendel", doctor: "Dr. Hannah Reeves", department: "Cardiology", date: new Date(Date.now() + 86400000).toISOString(), status: "Confirmed", reason: "Follow-up consult" },
    { id: "A-1002", patient: "M. Garrison",  doctor: "Dr. Hannah Reeves", department: "Cardiology", date: new Date(Date.now() + 2*86400000).toISOString(), status: "Requested", reason: "Chest pain" },
    { id: "A-1003", patient: "P. Adeyemi",   doctor: "Dr. Patel",         department: "GP",         date: new Date(Date.now() + 3*86400000).toISOString(), status: "Confirmed", reason: "Annual check" },
  ],
  prescriptions: [
    { id: "RX-20419", patient: "Sarah Mendel", doctor: "Dr. Hannah Reeves", medication: "Atorvastatin", dosage: "20mg · 1x daily · 30d", status: "Pending",   issuedAt: new Date().toISOString() },
    { id: "RX-20420", patient: "M. Garrison",  doctor: "Dr. Hannah Reeves", medication: "Amoxicillin",  dosage: "500mg · 3x daily · 7d", status: "Dispensed", issuedAt: new Date(Date.now()-86400000).toISOString() },
  ],
  labOrders: [
    { id: "L-7740", patient: "Sarah Mendel", doctor: "Dr. Hannah Reeves", test: "Lipid panel", status: "Reported", result: "LDL 142 mg/dL · HDL 48 · TG 180", orderedAt: new Date(Date.now()-2*86400000).toISOString() },
    { id: "L-7741", patient: "M. Garrison",  doctor: "Dr. Hannah Reeves", test: "CBC + Differential", status: "Running", orderedAt: new Date().toISOString() },
  ],
  invoices: [
    { id: "INV-44210", patient: "Sarah Mendel", items: [{ label: "Cardiology consult", amount: 180 }, { label: "Lipid panel", amount: 60 }], total: 240, status: "Unpaid", issuedAt: new Date().toISOString() },
    { id: "INV-44211", patient: "M. Garrison",  items: [{ label: "ER triage", amount: 320 }], total: 320, status: "Insurance pending", issuedAt: new Date(Date.now()-86400000).toISOString() },
  ],
};

function read(): Store {
  if (typeof window === "undefined") return seed;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed;
    return JSON.parse(raw) as Store;
  } catch { return seed; }
}

function write(s: Store) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event("mediqore:store"));
}

export function resetStore() { write(seed); }

export function useStore() {
  const [store, setStore] = useState<Store>(seed);
  useEffect(() => {
    setStore(read());
    const sync = () => setStore(read());
    window.addEventListener("mediqore:store", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("mediqore:store", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return store;
}

function uid(prefix: string) {
  return `${prefix}-${Math.floor(1000 + Math.random()*9000)}`;
}

// Mutations
export const actions = {
  addAppointment(a: Omit<Appointment, "id" | "status"> & { status?: Appointment["status"] }) {
    const s = read();
    s.appointments.unshift({ id: uid("A"), status: a.status ?? "Requested", ...a });
    write(s);
  },
  setAppointmentStatus(id: string, status: Appointment["status"]) {
    const s = read();
    s.appointments = s.appointments.map(x => x.id === id ? { ...x, status } : x);
    write(s);
  },
  addPrescription(p: Omit<Prescription, "id" | "status" | "issuedAt">) {
    const s = read();
    s.prescriptions.unshift({ id: uid("RX"), status: "Pending", issuedAt: new Date().toISOString(), ...p });
    write(s);
  },
  setPrescriptionStatus(id: string, status: Prescription["status"]) {
    const s = read();
    s.prescriptions = s.prescriptions.map(x => x.id === id ? { ...x, status } : x);
    write(s);
  },
  addLabOrder(o: Omit<LabOrder, "id" | "status" | "orderedAt">) {
    const s = read();
    s.labOrders.unshift({ id: uid("L"), status: "Ordered", orderedAt: new Date().toISOString(), ...o });
    write(s);
  },
  setLabStatus(id: string, status: LabOrder["status"], result?: string) {
    const s = read();
    s.labOrders = s.labOrders.map(x => x.id === id ? { ...x, status, result: result ?? x.result } : x);
    write(s);
  },
  payInvoice(id: string) {
    const s = read();
    s.invoices = s.invoices.map(x => x.id === id ? { ...x, status: "Paid" } : x);
    write(s);
  },
  claimInsurance(id: string) {
    const s = read();
    s.invoices = s.invoices.map(x => x.id === id ? { ...x, status: "Insurance pending" } : x);
    write(s);
  },
  addInvoice(i: Omit<Invoice, "id" | "status" | "issuedAt" | "total"> & { status?: Invoice["status"] }) {
    const s = read();
    const total = i.items.reduce((a, b) => a + b.amount, 0);
    s.invoices.unshift({ id: uid("INV"), status: i.status ?? "Unpaid", issuedAt: new Date().toISOString(), total, ...i });
    write(s);
  },
};
