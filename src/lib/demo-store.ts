// Shared mock data store for Mediqore demo. Persists to localStorage.
import { useEffect, useState } from "react";

export type Appointment = {
  id: string;
  patient: string;
  doctor: string;
  department: string;
  date: string;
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

export type Patient = {
  id: string;
  name: string;
  dob: string;
  sex: "F" | "M" | "X";
  bloodType: string;
  phone: string;
  allergies: string[];
  conditions: string[];
  insurance?: string;
};

export type Staff = {
  id: string;
  name: string;
  role: "Doctor" | "Nurse" | "Pharmacist" | "Lab" | "Admin";
  department: string;
  email: string;
  hospital: string;
  status: "On duty" | "Off duty" | "On call";
};

export type PharmacyItem = {
  id: string;
  name: string;
  category: "Antibiotic" | "Analgesic" | "Cardio" | "OTC" | "Vitamin";
  price: number;
  stock: number;
  rx: boolean;
  vendor: "In-house" | "MedSupply Co" | "PharmaNet" | "GlobalRx";
};

export type AmbulanceCall = {
  id: string;
  patient: string;
  location: string;
  severity: "Critical" | "Urgent" | "Stable";
  status: "Dispatched" | "En route" | "On scene" | "Transporting" | "Arrived";
  unit: string;
  calledAt: string;
};

export type Hospital = {
  id: string;
  name: string;
  city: string;
  beds: number;
  occupancy: number;
  status: "Operational" | "High load" | "Diversion";
};

export type Notification = {
  id: string;
  to: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
};

type Store = {
  appointments: Appointment[];
  prescriptions: Prescription[];
  labOrders: LabOrder[];
  invoices: Invoice[];
  patients: Patient[];
  staff: Staff[];
  pharmacy: PharmacyItem[];
  ambulance: AmbulanceCall[];
  hospitals: Hospital[];
  notifications: Notification[];
};

const KEY = "mediqore.store.v2";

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
  patients: [
    { id: "P-001", name: "Sarah Mendel", dob: "1984-03-12", sex: "F", bloodType: "A+", phone: "+1 415 555 0119", allergies: ["Penicillin"], conditions: ["Hyperlipidemia"], insurance: "BlueCross #883-21" },
    { id: "P-002", name: "M. Garrison",  dob: "1971-09-02", sex: "M", bloodType: "O-", phone: "+1 415 555 0142", allergies: [], conditions: ["Hypertension"], insurance: "Aetna #441-09" },
    { id: "P-003", name: "P. Adeyemi",   dob: "1995-12-30", sex: "F", bloodType: "B+", phone: "+44 20 7946 0033", allergies: ["Sulfa"], conditions: [], insurance: "NHS" },
    { id: "P-004", name: "L. Okafor",    dob: "2002-06-18", sex: "M", bloodType: "AB+", phone: "+234 803 555 0177", allergies: [], conditions: ["Asthma"] },
  ],
  staff: [
    { id: "S-101", name: "Dr. Hannah Reeves", role: "Doctor",     department: "Cardiology", email: "h.reeves@mediqore.demo",  hospital: "Mediqore Central", status: "On duty" },
    { id: "S-102", name: "Dr. Patel",         role: "Doctor",     department: "GP",         email: "patel@mediqore.demo",     hospital: "Mediqore Central", status: "On call" },
    { id: "S-103", name: "Dr. Lim",           role: "Doctor",     department: "Pediatrics", email: "lim@mediqore.demo",       hospital: "Mediqore North",   status: "Off duty" },
    { id: "S-201", name: "Nurse J. Ortega",   role: "Nurse",      department: "ER",         email: "j.ortega@mediqore.demo",  hospital: "Mediqore Central", status: "On duty" },
    { id: "S-301", name: "K. Cho",            role: "Pharmacist", department: "Pharmacy",   email: "k.cho@mediqore.demo",     hospital: "Mediqore Central", status: "On duty" },
    { id: "S-401", name: "R. Tanaka",         role: "Lab",        department: "Lab",        email: "r.tanaka@mediqore.demo",  hospital: "Mediqore Central", status: "On duty" },
  ],
  pharmacy: [
    { id: "M-1", name: "Atorvastatin 20mg",  category: "Cardio",     price: 14.50, stock: 320, rx: true,  vendor: "In-house" },
    { id: "M-2", name: "Amoxicillin 500mg",  category: "Antibiotic", price:  9.20, stock: 180, rx: true,  vendor: "MedSupply Co" },
    { id: "M-3", name: "Ibuprofen 200mg",    category: "Analgesic",  price:  4.00, stock: 1240, rx: false, vendor: "In-house" },
    { id: "M-4", name: "Paracetamol 500mg",  category: "OTC",        price:  3.20, stock: 980, rx: false, vendor: "PharmaNet" },
    { id: "M-5", name: "Vitamin D3 1000IU",  category: "Vitamin",    price: 11.00, stock:  46, rx: false, vendor: "GlobalRx" },
    { id: "M-6", name: "Lisinopril 10mg",    category: "Cardio",     price:  8.40, stock:  12, rx: true,  vendor: "MedSupply Co" },
  ],
  ambulance: [
    { id: "AMB-501", patient: "Unknown · male ~60", location: "5th & Mission, SF", severity: "Critical", status: "Transporting", unit: "Unit 7", calledAt: new Date(Date.now()-12*60000).toISOString() },
    { id: "AMB-502", patient: "J. Park",            location: "Oak Tower lobby",   severity: "Urgent",   status: "On scene",    unit: "Unit 3", calledAt: new Date(Date.now()-4*60000).toISOString() },
  ],
  hospitals: [
    { id: "H-1", name: "Mediqore Central", city: "San Francisco", beds: 420, occupancy: 78, status: "Operational" },
    { id: "H-2", name: "Mediqore North",   city: "Oakland",       beds: 210, occupancy: 91, status: "High load" },
    { id: "H-3", name: "Mediqore Bay",     city: "Berkeley",      beds: 160, occupancy: 64, status: "Operational" },
    { id: "H-4", name: "Mediqore South",   city: "San Jose",      beds: 340, occupancy: 96, status: "Diversion" },
  ],
  notifications: [
    { id: "N-1", to: "Sarah Mendel",        title: "Lab results ready",    body: "Lipid panel results are now in your record.", at: new Date(Date.now()-3600000).toISOString(), read: false },
    { id: "N-2", to: "Dr. Hannah Reeves",   title: "New appointment",      body: "M. Garrison requested a visit for chest pain.", at: new Date(Date.now()-1800000).toISOString(), read: false },
  ],
};

function read(): Store {
  if (typeof window === "undefined") return seed;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as Partial<Store>;
    return { ...seed, ...parsed };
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

export const actions = {
  addAppointment(a: Omit<Appointment, "id" | "status"> & { status?: Appointment["status"] }) {
    const s = read();
    s.appointments.unshift({ id: uid("A"), status: a.status ?? "Requested", ...a });
    s.notifications.unshift({ id: uid("N"), to: a.doctor, title: "New appointment", body: `${a.patient} requested ${a.department}.`, at: new Date().toISOString(), read: false });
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
    if (status === "Reported") {
      const o = s.labOrders.find(x => x.id === id);
      if (o) s.notifications.unshift({ id: uid("N"), to: o.patient, title: "Lab results ready", body: `${o.test} results are now in your record.`, at: new Date().toISOString(), read: false });
    }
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
  addPatient(p: Omit<Patient, "id">) {
    const s = read();
    s.patients.unshift({ id: uid("P"), ...p });
    write(s);
  },
  updatePatient(id: string, patch: Partial<Omit<Patient, "id">>) {
    const s = read();
    s.patients = s.patients.map(x => x.id === id ? { ...x, ...patch } : x);
    write(s);
  },
  deletePatient(id: string) {
    const s = read();
    s.patients = s.patients.filter(x => x.id !== id);
    write(s);
  },
  addStaff(st: Omit<Staff, "id">) {
    const s = read();
    s.staff.unshift({ id: uid("S"), ...st });
    write(s);
  },
  updateStaff(id: string, patch: Partial<Omit<Staff, "id">>) {
    const s = read();
    s.staff = s.staff.map(x => x.id === id ? { ...x, ...patch } : x);
    write(s);
  },
  deleteStaff(id: string) {
    const s = read();
    s.staff = s.staff.filter(x => x.id !== id);
    write(s);
  },
  setStaffStatus(id: string, status: Staff["status"]) {
    const s = read();
    s.staff = s.staff.map(x => x.id === id ? { ...x, status } : x);
    write(s);
  },
  addPharmacyItem(p: Omit<PharmacyItem, "id">) {
    const s = read();
    s.pharmacy.unshift({ id: uid("M"), ...p });
    write(s);
  },
  updatePharmacyItem(id: string, patch: Partial<Omit<PharmacyItem, "id">>) {
    const s = read();
    s.pharmacy = s.pharmacy.map(x => x.id === id ? { ...x, ...patch } : x);
    write(s);
  },
  deletePharmacyItem(id: string) {
    const s = read();
    s.pharmacy = s.pharmacy.filter(x => x.id !== id);
    write(s);
  },
  restockItem(id: string, qty: number) {
    const s = read();
    s.pharmacy = s.pharmacy.map(x => x.id === id ? { ...x, stock: x.stock + qty } : x);
    write(s);
  },
  buyItem(id: string, qty: number, buyer: string) {
    const s = read();
    const item = s.pharmacy.find(x => x.id === id);
    if (!item || item.stock < qty) return;
    s.pharmacy = s.pharmacy.map(x => x.id === id ? { ...x, stock: x.stock - qty } : x);
    const total = +(item.price * qty).toFixed(2);
    s.invoices.unshift({ id: uid("INV"), patient: buyer, items: [{ label: `${item.name} x${qty}`, amount: total }], total, status: "Unpaid", issuedAt: new Date().toISOString() });
    write(s);
  },
  dispatchAmbulance(c: Omit<AmbulanceCall, "id" | "status" | "calledAt"> & { status?: AmbulanceCall["status"] }) {
    const s = read();
    s.ambulance.unshift({ id: uid("AMB"), status: c.status ?? "Dispatched", calledAt: new Date().toISOString(), ...c });
    write(s);
  },
  setAmbulanceStatus(id: string, status: AmbulanceCall["status"]) {
    const s = read();
    s.ambulance = s.ambulance.map(x => x.id === id ? { ...x, status } : x);
    write(s);
  },
  addHospital(h: Omit<Hospital, "id">) {
    const s = read();
    s.hospitals.unshift({ id: uid("H"), ...h });
    write(s);
  },
  updateHospital(id: string, patch: Partial<Omit<Hospital, "id">>) {
    const s = read();
    s.hospitals = s.hospitals.map(x => x.id === id ? { ...x, ...patch } : x);
    write(s);
  },
  deleteHospital(id: string) {
    const s = read();
    s.hospitals = s.hospitals.filter(x => x.id !== id);
    write(s);
  },
  setHospitalStatus(id: string, status: Hospital["status"]) {
    const s = read();
    s.hospitals = s.hospitals.map(x => x.id === id ? { ...x, status } : x);
    write(s);
  },
  markNotificationRead(id: string) {
    const s = read();
    s.notifications = s.notifications.map(x => x.id === id ? { ...x, read: true } : x);
    write(s);
  },
};
