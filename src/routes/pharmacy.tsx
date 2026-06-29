import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getSession, type Session } from "@/lib/demo-auth";
import { actions, useStore, type PharmacyItem } from "@/lib/demo-store";

export const Route = createFileRoute("/pharmacy")({
  head: () => ({ meta: [{ title: "Pharmacy — Mediqore" }] }),
  component: PharmacyPage,
});

const CATEGORIES: PharmacyItem["category"][] = ["Antibiotic", "Analgesic", "Cardio", "OTC", "Vitamin"];
const VENDORS: PharmacyItem["vendor"][] = ["In-house", "MedSupply Co", "PharmaNet", "GlobalRx"];
const EMPTY: Omit<PharmacyItem, "id"> = {
  name: "", category: "OTC", price: 0, stock: 0, rx: false, vendor: "In-house",
};

function PharmacyPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const { pharmacy } = useStore();
  const [category, setCategory] = useState<string>("All");
  const [view, setView] = useState<"market" | "inventory">("market");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<PharmacyItem, "id">>(EMPTY);

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate({ to: "/login" }); return; }
    setSession(s);
    if (s.role === "Pharmacist" || s.role === "Admin") setView("inventory");
  }, [navigate]);

  if (!session) return null;
  const categories = ["All", ...CATEGORIES];
  const items = category === "All" ? pharmacy : pharmacy.filter(p => p.category === category);
  const canManage = session.role === "Pharmacist" || session.role === "Admin";

  function startEdit(i: PharmacyItem) {
    setEditingId(i.id);
    const { id: _id, ...rest } = i;
    setForm(rest);
  }
  function cancelEdit() { setEditingId(null); setForm(EMPTY); }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name) return;
    if (editingId) actions.updatePharmacyItem(editingId, form);
    else actions.addPharmacyItem(form);
    setEditingId(null);
    setForm(EMPTY);
  }
  function remove(id: string) {
    if (!confirm("Delete this pharmacy item?")) return;
    actions.deletePharmacyItem(id);
    if (editingId === id) cancelEdit();
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="container-page py-16">
        <p className="eyebrow">Pharmacy</p>
        <h1 className="mt-4 text-5xl text-foreground">Marketplace & inventory</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">Internal pharmacy stock plus connected external vendors.</p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2 flex-wrap">
            {categories.map(c => (
              <button key={c} onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-full text-xs uppercase tracking-widest border ${category === c ? "bg-ink text-primary-foreground border-ink" : "border-border text-muted-foreground hover:text-foreground"}`}>
                {c}
              </button>
            ))}
          </div>
          {canManage && (
            <div className="flex rounded-full border border-border bg-card p-1 text-xs">
              <button onClick={() => setView("market")} className={`px-3 py-1 rounded-full ${view === "market" ? "bg-ink text-primary-foreground" : "text-muted-foreground"}`}>Marketplace</button>
              <button onClick={() => setView("inventory")} className={`px-3 py-1 rounded-full ${view === "inventory" ? "bg-ink text-primary-foreground" : "text-muted-foreground"}`}>Inventory</button>
            </div>
          )}
        </div>

        {view === "market" ? (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map(i => (
              <div key={i.id} className="rounded-2xl border border-border bg-card p-5 flex flex-col">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-lg text-foreground">{i.name}</h3>
                    <p className="text-xs font-mono text-muted-foreground mt-0.5">{i.id} · {i.vendor}</p>
                  </div>
                  {i.rx && <span className="text-[10px] px-2 py-0.5 rounded-full bg-paper border border-border uppercase tracking-widest">Rx</span>}
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <p className="font-display text-2xl text-foreground">${i.price.toFixed(2)}</p>
                  <p className={`text-xs ${i.stock < 50 ? "text-amber-600" : "text-muted-foreground"}`}>{i.stock} in stock</p>
                </div>
                <button
                  disabled={i.rx && session.role === "Patient"}
                  onClick={() => actions.buyItem(i.id, 1, session.name)}
                  className="btn-primary hover:btn-primary-hover mt-4 disabled:opacity-50 disabled:cursor-not-allowed">
                  {i.rx && session.role === "Patient" ? "Prescription required" : "Order · 1 unit"}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 grid lg:grid-cols-[2fr_1fr] gap-6">
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-paper text-left text-xs uppercase tracking-widest text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3">Item</th>
                    <th className="px-5 py-3">Vendor</th>
                    <th className="px-5 py-3">Price</th>
                    <th className="px-5 py-3">Stock</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map(i => (
                    <tr key={i.id} className={editingId === i.id ? "bg-paper" : ""}>
                      <td className="px-5 py-3">
                        <p className="text-foreground">{i.name}</p>
                        <p className="text-xs font-mono text-muted-foreground">{i.id} · {i.category}{i.rx ? " · Rx" : ""}</p>
                      </td>
                      <td className="px-5 py-3">{i.vendor}</td>
                      <td className="px-5 py-3 font-mono">${i.price.toFixed(2)}</td>
                      <td className={`px-5 py-3 font-mono ${i.stock < 50 ? "text-amber-600" : ""}`}>{i.stock}</td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button onClick={() => actions.restockItem(i.id, 50)} className="text-xs px-2 py-1 rounded-md border border-border hover:bg-paper">+50</button>
                        <button onClick={() => startEdit(i)} className="ml-1 text-xs px-2 py-1 rounded-md border border-border hover:bg-paper">Edit</button>
                        <button onClick={() => remove(i.id)} className="ml-1 text-xs px-2 py-1 rounded-md border border-border text-red-600 hover:bg-paper">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-6 space-y-3 h-fit">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl">{editingId ? `Edit ${editingId}` : "Add item"}</h3>
                {editingId && <button type="button" onClick={cancelEdit} className="text-xs text-muted-foreground hover:text-foreground">Cancel</button>}
              </div>
              <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Medication name" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"/>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value as PharmacyItem["category"]})} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <select value={form.vendor} onChange={e => setForm({...form, vendor: e.target.value as PharmacyItem["vendor"]})} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
                {VENDORS.map(v => <option key={v}>{v}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input required type="number" step="0.01" min="0" value={form.price} onChange={e => setForm({...form, price: parseFloat(e.target.value) || 0})} placeholder="Price" className="rounded-md border border-border bg-background px-3 py-2 text-sm"/>
                <input required type="number" min="0" value={form.stock} onChange={e => setForm({...form, stock: parseInt(e.target.value) || 0})} placeholder="Stock" className="rounded-md border border-border bg-background px-3 py-2 text-sm"/>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.rx} onChange={e => setForm({...form, rx: e.target.checked})}/>
                Prescription required
              </label>
              <button className="btn-primary hover:btn-primary-hover w-full">{editingId ? "Save changes" : "Add item"}</button>
            </form>
          </div>
        )}
      </section>
      <SiteFooter />
    </div>
  );
}
