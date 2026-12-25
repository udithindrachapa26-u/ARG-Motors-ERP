"use client";

import { useState, type FormEvent } from "react";
import { Plus, X, Bike, Trash2, Boxes, Coins, TrendingUp, Search, AlertTriangle } from "lucide-react";
import Card from "@/components/Card";
import KpiGrid from "@/components/KpiGrid";
import { useStore } from "@/lib/store";
import { rs } from "@/lib/format";
import type { Unit } from "@/lib/types";

const input =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100";
const blank = { name: "", price: "", parts: [{ name: "", price: "" }] };

export default function ReconditionPage() {
  const { units, addUnit, deleteUnit } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [searchQuery, setSearchQuery] = useState("");
  const [unitToDelete, setUnitToDelete] = useState<Unit | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const setPart = (i: number, k: "name" | "price", v: string) =>
    setForm({
      ...form,
      parts: form.parts.map((p, j) => (j === i ? { ...p, [k]: v } : p)),
    });
  const addRow = () =>
    setForm({ ...form, parts: [...form.parts, { name: "", price: "" }] });
  const removeRow = (i: number) =>
    setForm({ ...form, parts: form.parts.filter((_, j) => j !== i) });

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parts = form.parts
      .filter((p) => p.name.trim())
      .map((p, i) => ({
        id: i + 1,
        name: p.name.trim(),
        price: Number(p.price) || 0,
        sold: false,
      }));
    addUnit({ name: form.name.trim(), price: Number(form.price), parts });
    setForm(blank);
    setOpen(false);
  }

  // KPI numbers
  const invested = units.reduce((s, u) => s + u.price, 0);
  const allParts = units.flatMap((u) => u.parts);
  const available = allParts.filter((p) => !p.sold);
  const availableValue = available.reduce((s, p) => s + p.price, 0);
  const recovered = allParts.filter((p) => p.sold).reduce((s, p) => s + p.price, 0);
  const pct = invested ? Math.round((recovered / invested) * 100) : 0;

  const q = searchQuery.trim().toLowerCase();
  const filteredUnits = units
    .map((u) => {
      const unitMatches = u.name.toLowerCase().includes(q);
      const matchingParts = q ? u.parts.filter((p) => p.name.toLowerCase().includes(q)) : u.parts;
      if (!q || unitMatches || matchingParts.length > 0) {
        return {
          ...u,
          parts: unitMatches ? u.parts : matchingParts,
        };
      }
      return null;
    })
    .filter((u): u is typeof units[number] => u !== null);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Recondition parts</h2>
          <p className="text-sm text-slate-500">
            Parts from bikes bought as full units and cut up.
          </p>
        </div>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-green-600/30 hover:bg-green-700"
        >
          {open ? <X size={16} /> : <Plus size={16} />}
          {open ? "Close" : "Add unit"}
        </button>
      </div>

      <KpiGrid
        items={[
          {
            label: "Units bought",
            value: String(units.length),
            note: `Invested ${rs(invested)}`,
            icon: Bike,
            tint: "bg-green-50 text-green-600",
          },
          {
            label: "Parts available",
            value: String(available.length),
            note: `${allParts.length} parts in total`,
            icon: Boxes,
            tint: "bg-slate-100 text-slate-600",
          },
          {
            label: "Available parts value",
            value: rs(availableValue),
            note: "If all sold",
            icon: Coins,
            tint: "bg-orange-50 text-orange-500",
          },
          {
            label: "Recovered",
            value: rs(recovered),
            note: `${pct}% of investment`,
            icon: TrendingUp,
            tint: "bg-emerald-50 text-emerald-600",
          },
        ]}
      />

      {open && (
        <Card className="p-5">
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-xs font-semibold text-slate-600 sm:col-span-2">
                Unit name (bike)
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={`${input} mt-1`}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Unit price (Rs.)
                <input
                  required
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className={`${input} mt-1`}
                />
              </label>
            </div>

            <p className="text-xs font-semibold text-slate-600">Parts from this unit</p>
            {form.parts.map((p, i) => (
              <div key={i} className="flex gap-3">
                <input
                  placeholder="Part name"
                  value={p.name}
                  onChange={(e) => setPart(i, "name", e.target.value)}
                  className={input}
                />
                <input
                  placeholder="Price"
                  type="number"
                  min="0"
                  value={p.price}
                  onChange={(e) => setPart(i, "price", e.target.value)}
                  className={`${input} max-w-40`}
                />
                <button
                  type="button"
                  onClick={() => removeRow(i)}
                  disabled={form.parts.length === 1}
                  aria-label="Remove part"
                  className="px-2 text-slate-400 hover:text-red-500 disabled:opacity-30"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={addRow}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                + Add another part
              </button>
              <button className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700">
                Save unit
              </button>
            </div>
          </form>
        </Card>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm">
        <div className="flex min-w-56 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-100">
          <Search size={16} className="text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search bike (e.g. CD 125, Pulsar) or part (e.g. Engine, Fork)..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500">
          Showing <span className="font-bold text-slate-900">{filteredUnits.length}</span> of {units.length} units
        </p>
      </div>

      {filteredUnits.length === 0 && (
        <Card className="p-8 text-center text-xs text-slate-400">
          No recondition units or parts matching &ldquo;{searchQuery}&rdquo;.
        </Card>
      )}

      {filteredUnits.map((u) => {
        const value = u.parts.reduce((sum, p) => sum + p.price, 0);
        return (
          <Card key={u.id}>
            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-green-50 text-green-600">
                  <Bike size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{u.name}</h3>
                  <p className="text-xs text-slate-500">
                    Unit price {rs(u.price)} · {u.parts.length} parts
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <p className="text-xs text-slate-500">
                  Parts value{" "}
                  <span className="font-bold text-slate-900">{rs(value)}</span>
                </p>

                <button
                  type="button"
                  onClick={() => setUnitToDelete(u)}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  title={`Delete ${u.name}`}
                >
                  <Trash2 size={13} />
                  <span>Delete unit</span>
                </button>
              </div>
            </div>

            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-y border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3">Part name</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {u.parts.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3 text-xs font-semibold text-slate-900">
                      {p.name}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-700">{rs(p.price)}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          p.sold
                            ? "bg-slate-100 text-slate-500"
                            : "bg-emerald-50 text-emerald-600"
                        }`}
                      >
                        {p.sold ? "Sold" : "Available"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        );
      })}

      {/* Delete Unit Confirmation Modal */}
      {unitToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-100 text-red-600">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Delete Recondition Unit?</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Are you sure you want to delete <span className="font-semibold text-slate-900">&ldquo;{unitToDelete.name}&rdquo;</span>? This will permanently delete the unit and all its {unitToDelete.parts.length} parts from inventory.
                </p>
              </div>
            </div>

            {unitToDelete.parts.some((p) => p.sold) && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                  <AlertTriangle size={15} />
                  <span>Warning: Sold parts recorded</span>
                </div>
                <p className="mt-1">
                  {unitToDelete.parts.filter((p) => p.sold).length} part(s) from this unit have already been recorded as sold in past sales.
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setUnitToDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={async () => {
                  setIsDeleting(true);
                  try {
                    await deleteUnit(unitToDelete.id);
                    setUnitToDelete(null);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete Unit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}