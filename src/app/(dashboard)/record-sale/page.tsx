"use client";

import { useState } from "react";
import { Trash2, Plus, Search, X } from "lucide-react";
import Card from "@/components/Card";
import Receipt from "@/components/Receipt";
import { useStore } from "@/lib/store";
import { rs } from "@/lib/format";
import type { Category, Sale, SaleLine, PaymentMethod } from "@/lib/types";

const input =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100";

export default function RecordSalePage() {
  const { modParts, units, recordSale } = useStore();
  const [category, setCategory] = useState<Category>("modification");
  const [unitId, setUnitId] = useState("");
  const [partId, setPartId] = useState("");
  const [qty, setQty] = useState("1");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [searchPart, setSearchPart] = useState("");
  const [reconSearch, setReconSearch] = useState("");
  const [cart, setCart] = useState<SaleLine[]>([]);
  const [receipt, setReceipt] = useState<Sale | null>(null);

  // cart eke thiyena ewa bedala stock eken adu karanawa
  const inCart = (id: number) =>
    cart.filter((l) => l.category === "modification" && l.partId === id).reduce((s, l) => s + l.qty, 0);
  const modLeft = (id: number, bought: number, sold: number) => bought - sold - inCart(id);
  const reconInCart = (uid: number, pid: number) =>
    cart.some((l) => l.category === "recondition" && l.unitId === uid && l.partId === pid);

  const modOptions = modParts.filter((p) => modLeft(p.id, p.bought, p.sold) > 0);
  const qMod = searchPart.trim().toLowerCase();
  const filteredModOptions = modOptions.filter((p) =>
    qMod ? p.name.toLowerCase().includes(qMod) : true,
  );

  const qRecon = reconSearch.trim().toLowerCase();
  const allAvailableReconParts = units.flatMap((u) =>
    u.parts
      .filter((p) => !p.sold && !reconInCart(u.id, p.id))
      .map((p) => ({ unit: u, part: p })),
  );
  const filteredReconParts = allAvailableReconParts.filter(
    ({ unit: u, part: p }) =>
      qRecon
        ? p.name.toLowerCase().includes(qRecon) || u.name.toLowerCase().includes(qRecon)
        : true,
  );

  const unitOptions = units.filter((u) => u.parts.some((p) => !p.sold && !reconInCart(u.id, p.id)));
  const unit = units.find((u) => u.id === Number(unitId));
  const partOptions = unit?.parts.filter((p) => !p.sold && !reconInCart(unit.id, p.id)) ?? [];

  function switchCategory(c: Category) {
    setCategory(c);
    setUnitId("");
    setPartId("");
    setQty("1");
    setSearchPart("");
    setReconSearch("");
  }

  function addLine() {
    if (category === "modification") {
      const p = modParts.find((x) => x.id === Number(partId));
      if (!p) return;
      const n = Math.min(Math.max(Number(qty) || 1, 1), modLeft(p.id, p.bought, p.sold));
      setCart([...cart, { category, partId: p.id, name: p.name, qty: n, price: p.salePrice, cost: p.costPrice }]);
    } else {
      const p = unit?.parts.find((x) => x.id === Number(partId));
      if (!unit || !p) return;
      setCart([...cart, { category, partId: p.id, unitId: unit.id, name: p.name, unitName: unit.name, qty: 1, price: p.price }]);
    }
    setPartId("");
    setQty("1");
    setSearchPart("");
    setReconSearch("");
  }

  async function complete() {
    if (!cart.length) return;
    try {
      setReceipt(await recordSale(cart, paymentMethod));
      setCart([]);
      setPaymentMethod("Cash");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Could not save the sale");
    }
  }

  const total = cart.reduce((s, l) => s + l.price * l.qty, 0);

  return (
    <>
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Record a sale</h2>
        <p className="text-sm text-slate-500">Add the parts sold, then complete the sale to get a receipt.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="space-y-4 p-5 lg:col-span-3">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            {(["modification", "recondition"] as Category[]).map((c) => (
              <button
                key={c}
                onClick={() => switchCategory(c)}
                className={`rounded-lg py-2 text-xs font-semibold capitalize transition ${category === c ? "bg-white text-green-600 shadow-sm" : "text-slate-500"
                  }`}
              >
                {c} part
              </button>
            ))}
          </div>

          {category === "modification" ? (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Search & select part
                </label>
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search part by name..."
                    value={searchPart}
                    onChange={(e) => setSearchPart(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-8 py-2 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                  />
                  {searchPart && (
                    <button
                      type="button"
                      onClick={() => setSearchPart("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {searchPart && (
                  <div className="mt-2 max-h-40 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/80 p-1.5 space-y-1">
                    {filteredModOptions.length === 0 ? (
                      <p className="py-2 text-center text-xs text-slate-400">
                        No parts matching &ldquo;{searchPart}&rdquo;
                      </p>
                    ) : (
                      filteredModOptions.map((p) => {
                        const isSelected = partId === String(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setPartId(String(p.id));
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition ${
                              isSelected
                                ? "bg-green-600 font-semibold text-white shadow-sm"
                                : "border border-slate-100 bg-white text-slate-800 hover:bg-green-50 hover:text-green-800"
                            }`}
                          >
                            <span className="font-medium">{p.name}</span>
                            <span className={isSelected ? "text-green-100" : "text-slate-500"}>
                              {modLeft(p.id, p.bought, p.sold)} left · {rs(p.salePrice)}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}

                <select
                  value={partId}
                  onChange={(e) => setPartId(e.target.value)}
                  className={`${input} mt-2`}
                >
                  <option value="">
                    {filteredModOptions.length === 0
                      ? "No parts found"
                      : searchPart
                      ? `-- Select from ${filteredModOptions.length} matching parts --`
                      : "Or select from dropdown"}
                  </option>
                  {filteredModOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {modLeft(p.id, p.bought, p.sold)} left · {rs(p.salePrice)}
                    </option>
                  ))}
                </select>
              </div>

              <label className="block text-xs font-semibold text-slate-600">
                Quantity
                <input
                  type="number"
                  min="1"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className={`${input} mt-1 max-w-32`}
                />
              </label>
            </>
          ) : (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Search recondition parts or bikes
                </label>
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search bike (e.g. CD 125) or part (e.g. Engine)..."
                    value={reconSearch}
                    onChange={(e) => setReconSearch(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-8 py-2 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                  />
                  {reconSearch && (
                    <button
                      type="button"
                      onClick={() => setReconSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {reconSearch && (
                  <div className="mt-2 max-h-44 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/80 p-1.5 space-y-1">
                    {filteredReconParts.length === 0 ? (
                      <p className="py-2 text-center text-xs text-slate-400">
                        No recondition parts matching &ldquo;{reconSearch}&rdquo;
                      </p>
                    ) : (
                      filteredReconParts.map(({ unit: u, part: p }) => {
                        const isSelected = unitId === String(u.id) && partId === String(p.id);
                        return (
                          <button
                            key={`${u.id}-${p.id}`}
                            type="button"
                            onClick={() => {
                              setUnitId(String(u.id));
                              setPartId(String(p.id));
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition ${
                              isSelected
                                ? "bg-green-600 font-semibold text-white shadow-sm"
                                : "border border-slate-100 bg-white text-slate-800 hover:bg-green-50 hover:text-green-800"
                            }`}
                          >
                            <div>
                              <span className="block font-medium">{p.name}</span>
                              <span className={`block text-[11px] ${isSelected ? "text-green-100" : "text-slate-400"}`}>
                                From: {u.name}
                              </span>
                            </div>
                            <span className={`font-semibold ${isSelected ? "text-white" : "text-slate-700"}`}>
                              {rs(p.price)}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-600">
                  Unit (bike)
                  <select
                    value={unitId}
                    onChange={(e) => {
                      setUnitId(e.target.value);
                      setPartId("");
                    }}
                    className={`${input} mt-1`}
                  >
                    <option value="">Select a unit</option>
                    {unitOptions.map((u) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-semibold text-slate-600">
                  Part
                  <select
                    value={partId}
                    onChange={(e) => setPartId(e.target.value)}
                    disabled={!unit}
                    className={`${input} mt-1`}
                  >
                    <option value="">Select a part</option>
                    {partOptions.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} · {rs(p.price)}</option>
                    ))}
                  </select>
                </label>
              </div>
            </>
          )}

          <button
            onClick={addLine}
            disabled={!partId}
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-40"
          >
            <Plus size={16} /> Add to sale
          </button>
        </Card>

        <Card className="flex flex-col p-5 lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-900">Current sale</h3>
          {cart.length === 0 ? (
            <p className="my-8 text-center text-xs text-slate-400">No items added yet.</p>
          ) : (
            <ul className="my-4 flex-1 divide-y divide-slate-100">
              {cart.map((l, i) => (
                <li key={i} className="flex items-center gap-3 py-3">
                  <span className="flex-1">
                    <span className="block text-xs font-semibold text-slate-900">{l.name}</span>
                    <span className="block text-[11px] capitalize text-slate-400">
                      {l.category}{l.unitName ? ` · ${l.unitName}` : ""} · {l.qty} × {rs(l.price)}
                    </span>
                  </span>
                  <span className="text-xs font-bold text-slate-900">{rs(l.qty * l.price)}</span>
                  <button
                    onClick={() => setCart(cart.filter((_, j) => j !== i))}
                    aria-label="Remove item"
                    className="text-slate-400 hover:text-red-500"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 border-t border-slate-100 pt-4">
            <span className="mb-2 block text-xs font-semibold text-slate-700">
              Payment method
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(["Cash", "Koko", "COD"] as const).map((m) => {
                const checked = paymentMethod === m;
                return (
                  <label
                    key={m}
                    className={`flex cursor-pointer select-none items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition ${
                      checked
                        ? "border-green-600 bg-green-50 text-green-700 shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={m}
                      checked={checked}
                      onChange={() => setPaymentMethod(m)}
                      className="h-3.5 w-3.5 accent-green-600"
                    />
                    <span>{m}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-between border-t border-slate-100 pt-4 text-sm font-bold text-slate-900">
            <span>Total</span>
            <span>{rs(total)}</span>
          </div>
          <button
            onClick={complete}
            disabled={!cart.length}
            className="mt-4 rounded-xl bg-green-600 py-3 text-sm font-semibold text-white shadow-sm shadow-green-600/30 hover:bg-green-700 disabled:opacity-40"
          >
            Complete sale
          </button>
        </Card>
      </div>

      {receipt && <Receipt sale={receipt} onClose={() => setReceipt(null)} />}
    </>
  );
}