"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  Plus,
  X,
  Boxes,
  Coins,
  ShoppingBag,
  TrendingUp,
  Search,
  RefreshCw,
  Edit2,
  Trash2,
  Calculator,
  AlertTriangle,
} from "lucide-react";
import Card from "@/components/Card";
import KpiGrid from "@/components/KpiGrid";
import { useStore } from "@/lib/store";
import { rs } from "@/lib/format";
import type { ModPart } from "@/lib/types";

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100";
const emptyNew = { name: "", costPrice: "", salePrice: "", bought: "" };

function Status({ left }: { left: number }) {
  const [text, cls] =
    left === 0
      ? ["Out of stock", "bg-red-50 text-red-500"]
      : left <= 5
        ? ["Low stock", "bg-orange-50 text-orange-600"]
        : ["In stock", "bg-emerald-50 text-emerald-600"];
  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${cls}`}>{text}</span>
  );
}

export default function ModificationPage() {
  const { modParts: parts, addModPart, updateModPart, deleteModPart } = useStore();

  // Top drawer / form state
  const [open, setOpen] = useState(false);
  const [panelTab, setPanelTab] = useState<"add" | "restock">("add");

  // Add new part state
  const [newForm, setNewForm] = useState(emptyNew);

  // Restock / Update stock state
  const [selectedPartId, setSelectedPartId] = useState<number | null>(null);
  const [addQty, setAddQty] = useState("");
  const [newBatchCost, setNewBatchCost] = useState("");
  const [rearrangedCost, setRearrangedCost] = useState("");
  const [newSalePrice, setNewSalePrice] = useState("");

  // Edit direct modal state
  const [editPart, setEditPart] = useState<ModPart | null>(null);
  const [editForm, setEditForm] = useState({ name: "", costPrice: "", salePrice: "", bought: "" });

  // Delete modal state
  const [partToDelete, setPartToDelete] = useState<ModPart | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");

  // Active part selected for restocking
  const selectedPart =
    parts.find((p) => p.id === (selectedPartId ?? parts[0]?.id)) ?? parts[0] ?? null;

  const selectPart = (part: ModPart) => {
    setSelectedPartId(part.id);
    setAddQty("");
    setNewBatchCost(String(part.costPrice));
    setRearrangedCost(String(part.costPrice));
    setNewSalePrice(String(part.salePrice));
  };

  // Handle new part input changes
  const setNew = (k: keyof typeof emptyNew) => (e: ChangeEvent<HTMLInputElement>) =>
    setNewForm({ ...newForm, [k]: e.target.value });

  // Save brand new part
  async function saveNewPart(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await addModPart({
      name: newForm.name.trim(),
      costPrice: Number(newForm.costPrice),
      salePrice: Number(newForm.salePrice),
      bought: Number(newForm.bought),
    });
    setNewForm(emptyNew);
    setOpen(false);
  }

  // Calculate weighted average cost price when restocking
  const remainingInStock = selectedPart ? selectedPart.bought - selectedPart.sold : 0;
  const addedQtyNum = Number(addQty) || 0;
  const batchCostNum = Number(newBatchCost) || 0;

  const calculatedWeightedCost = (): number => {
    if (!selectedPart || addedQtyNum <= 0) return selectedPart ? selectedPart.costPrice : 0;
    if (remainingInStock <= 0) return batchCostNum > 0 ? batchCostNum : selectedPart.costPrice;
    if (batchCostNum <= 0) return selectedPart.costPrice;
    const existingVal = remainingInStock * selectedPart.costPrice;
    const newVal = addedQtyNum * batchCostNum;
    return Math.round((existingVal + newVal) / (remainingInStock + addedQtyNum));
  };

  // Recalculate rearranged cost automatically when addedQty or batchCost changes
  const handleBatchCostChange = (val: string) => {
    setNewBatchCost(val);
    const num = Number(val) || 0;
    if (selectedPart && addedQtyNum > 0 && num > 0) {
      if (remainingInStock <= 0) {
        setRearrangedCost(String(num));
      } else {
        const weighted = Math.round(
          (remainingInStock * selectedPart.costPrice + addedQtyNum * num) /
            (remainingInStock + addedQtyNum),
        );
        setRearrangedCost(String(weighted));
      }
    }
  };

  const handleAddQtyChange = (val: string) => {
    setAddQty(val);
    const num = Number(val) || 0;
    if (selectedPart && num > 0 && batchCostNum > 0) {
      if (remainingInStock <= 0) {
        setRearrangedCost(String(batchCostNum));
      } else {
        const weighted = Math.round(
          (remainingInStock * selectedPart.costPrice + num * batchCostNum) /
            (remainingInStock + num),
        );
        setRearrangedCost(String(weighted));
      }
    }
  };

  // Save stock update
  async function saveStockUpdate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedPart) return;

    const qty = Number(addQty);
    const finalCost = Number(rearrangedCost) || calculatedWeightedCost();
    const finalSale = Number(newSalePrice) || selectedPart.salePrice;

    await updateModPart(selectedPart.id, {
      bought: selectedPart.bought + qty,
      costPrice: finalCost,
      salePrice: finalSale,
    });

    setAddQty("");
    setNewBatchCost("");
    setOpen(false);
  }

  // Open Edit Part direct modal
  const openEditModal = (p: ModPart) => {
    setEditPart(p);
    setEditForm({
      name: p.name,
      costPrice: String(p.costPrice),
      salePrice: String(p.salePrice),
      bought: String(p.bought),
    });
  };

  // Save direct edit
  async function saveDirectEdit(e: FormEvent) {
    e.preventDefault();
    if (!editPart) return;
    await updateModPart(editPart.id, {
      name: editForm.name.trim(),
      costPrice: Number(editForm.costPrice),
      salePrice: Number(editForm.salePrice),
      bought: Number(editForm.bought),
    });
    setEditPart(null);
  }

  // KPIs
  const inStock = parts.reduce((s, p) => s + (p.bought - p.sold), 0);
  const stockValue = parts.reduce((s, p) => s + (p.bought - p.sold) * p.costPrice, 0);
  const soldQty = parts.reduce((s, p) => s + p.sold, 0);
  const revenue = parts.reduce((s, p) => s + p.sold * p.salePrice, 0);
  const profit = parts.reduce((s, p) => s + p.sold * (p.salePrice - p.costPrice), 0);

  const q = searchQuery.trim().toLowerCase();
  const filteredParts = parts.filter((p) => (q ? p.name.toLowerCase().includes(q) : true));

  return (
    <>
      {/* Top Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Modification parts</h2>
          <p className="text-sm text-slate-500">
            Parts bought directly and sold as they are. Add new stock or update existing inventory.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              if (selectedPart) selectPart(selectedPart);
              else if (parts[0]) selectPart(parts[0]);
              setPanelTab("restock");
              setOpen(true);
            }}
            className="flex items-center gap-2 rounded-xl border border-green-600/30 bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700 shadow-sm transition hover:bg-green-100"
          >
            <RefreshCw size={15} />
            <span>Update Stock</span>
          </button>

          <button
            onClick={() => {
              setPanelTab("add");
              setOpen(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-green-600/30 transition hover:bg-green-700"
          >
            {open && panelTab === "add" ? <X size={16} /> : <Plus size={16} />}
            <span>Add New Part</span>
          </button>
        </div>
      </div>

      <KpiGrid
        items={[
          {
            label: "Items in stock",
            value: String(inStock),
            note: `${parts.length} part types`,
            icon: Boxes,
            tint: "bg-slate-100 text-slate-600",
          },
          {
            label: "Stock value",
            value: rs(stockValue),
            note: "At bought price",
            icon: Coins,
            tint: "bg-green-50 text-green-600",
          },
          {
            label: "Items sold",
            value: String(soldQty),
            note: `Revenue ${rs(revenue)}`,
            icon: ShoppingBag,
            tint: "bg-orange-50 text-orange-500",
          },
          {
            label: "Profit",
            value: rs(profit),
            note: "Sale price − bought price",
            icon: TrendingUp,
            tint: "bg-emerald-50 text-emerald-600",
          },
        ]}
      />

      {/* Slide-down Management Form (Add New vs. Update Stock) */}
      {open && (
        <Card className="p-5 shadow-lg border-green-200/80">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPanelTab("add")}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  panelTab === "add"
                    ? "bg-green-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Plus size={14} />
                <span>Add Brand New Part</span>
              </button>

              <button
                type="button"
                onClick={() => setPanelTab("restock")}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  panelTab === "restock"
                    ? "bg-green-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <RefreshCw size={14} />
                <span>Update Existing Stock & Rearrange Prices</span>
              </button>
            </div>

            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          </div>

          {/* TAB 1: ADD BRAND NEW PART */}
          {panelTab === "add" && (
            <form onSubmit={saveNewPart} className="mt-4 grid gap-4 sm:grid-cols-5">
              <label className="text-xs font-semibold text-slate-600 sm:col-span-2">
                Part name
                <input
                  required
                  placeholder="e.g. Handle Bar (Chrome)"
                  value={newForm.name}
                  onChange={setNew("name")}
                  className={`${inputCls} mt-1`}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Bought price (Rs.)
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="3000"
                  value={newForm.costPrice}
                  onChange={setNew("costPrice")}
                  className={`${inputCls} mt-1`}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Sale price (Rs.)
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="4500"
                  value={newForm.salePrice}
                  onChange={setNew("salePrice")}
                  className={`${inputCls} mt-1`}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Quantity bought
                <input
                  required
                  type="number"
                  min="1"
                  placeholder="10"
                  value={newForm.bought}
                  onChange={setNew("bought")}
                  className={`${inputCls} mt-1`}
                />
              </label>
              <div className="sm:col-span-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button className="rounded-lg bg-green-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-green-700">
                  Save Part to Inventory
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: UPDATE STOCK & REARRANGE PRICES */}
          {panelTab === "restock" && (
            <form onSubmit={saveStockUpdate} className="mt-4 space-y-4">
              {/* Part Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Select Modification Part to Update
                </label>
                <select
                  value={selectedPart?.id ?? ""}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    const p = parts.find((x) => x.id === id);
                    if (p) selectPart(p);
                  }}
                  className={`${inputCls} mt-1 font-medium`}
                >
                  {parts.map((p) => {
                    const left = p.bought - p.sold;
                    return (
                      <option key={p.id} value={p.id}>
                        {p.name} — In Stock: {left} | Bought: {rs(p.costPrice)} | Sale: {rs(p.salePrice)}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Current Status Banner */}
              {selectedPart && (
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 sm:grid-cols-4 text-xs">
                  <div>
                    <span className="text-slate-400">Current In Stock:</span>
                    <p className="text-sm font-bold text-slate-900">
                      {remainingInStock} items{" "}
                      <span className="text-[11px] font-normal text-slate-500">
                        (bought {selectedPart.bought}, sold {selectedPart.sold})
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400">Current Bought Price:</span>
                    <p className="text-sm font-bold text-slate-900">{rs(selectedPart.costPrice)}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Current Selling Price:</span>
                    <p className="text-sm font-bold text-slate-900">{rs(selectedPart.salePrice)}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Current Profit Margin:</span>
                    <p className="text-sm font-bold text-emerald-600">
                      +{rs(selectedPart.salePrice - selectedPart.costPrice)} / item
                    </p>
                  </div>
                </div>
              )}

              {/* Update Inputs */}
              <div className="grid gap-4 sm:grid-cols-4">
                <label className="text-xs font-semibold text-slate-600">
                  New Quantity Added
                  <input
                    required
                    type="number"
                    min="1"
                    placeholder="e.g. 10"
                    value={addQty}
                    onChange={(e) => handleAddQtyChange(e.target.value)}
                    className={`${inputCls} mt-1`}
                  />
                </label>

                <label className="text-xs font-semibold text-slate-600">
                  New Batch Bought Price (Rs.)
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="e.g. 3500"
                    value={newBatchCost}
                    onChange={(e) => handleBatchCostChange(e.target.value)}
                    className={`${inputCls} mt-1`}
                  />
                </label>

                <label className="text-xs font-semibold text-slate-600">
                  Rearranged Bought Price (Rs.)
                  <input
                    required
                    type="number"
                    min="0"
                    value={rearrangedCost}
                    onChange={(e) => setRearrangedCost(e.target.value)}
                    className={`${inputCls} mt-1 border-green-300 font-bold text-green-800`}
                  />
                </label>

                <label className="text-xs font-semibold text-slate-600">
                  Updated Selling Price (Rs.)
                  <input
                    required
                    type="number"
                    min="0"
                    value={newSalePrice}
                    onChange={(e) => setNewSalePrice(e.target.value)}
                    className={`${inputCls} mt-1 border-green-300 font-bold text-slate-900`}
                  />
                </label>
              </div>

              {/* Auto Weighted Calculation Details & Quick Chips */}
              {selectedPart && addedQtyNum > 0 && batchCostNum > 0 && (
                <div className="rounded-xl border border-green-200 bg-green-50/70 p-3 text-xs text-green-950">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Calculator size={15} className="text-green-700" />
                      <span>Rearranged Price Calculation (Weighted Average):</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRearrangedCost(String(calculatedWeightedCost()))}
                        className="rounded-md border border-green-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-green-700 shadow-xs hover:bg-green-100"
                      >
                        ⚡ Use Weighted Avg ({rs(calculatedWeightedCost())})
                      </button>
                      <button
                        type="button"
                        onClick={() => setRearrangedCost(String(batchCostNum))}
                        className="rounded-md border border-green-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-green-700 shadow-xs hover:bg-green-100"
                      >
                        🏷️ Use Batch Price ({rs(batchCostNum)})
                      </button>
                    </div>
                  </div>

                  <p className="mt-1.5 text-slate-700">
                    Formula: ({remainingInStock} in stock @ {rs(selectedPart.costPrice)} +{" "}
                    {addedQtyNum} new @ {rs(batchCostNum)}) ÷ ({remainingInStock + addedQtyNum}{" "}
                    total) ={" "}
                    <strong className="text-green-800">{rs(calculatedWeightedCost())}</strong>
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-4 border-t border-green-200/60 pt-2 text-[11px] font-semibold">
                    <span className="text-slate-600">
                      New Total In Stock:{" "}
                      <strong className="text-slate-900">
                        {remainingInStock + addedQtyNum} units
                      </strong>
                    </span>
                    <span className="text-slate-600">
                      Expected Profit / unit:{" "}
                      <strong className="text-emerald-700">
                        +
                        {rs(
                          (Number(newSalePrice) || selectedPart.salePrice) -
                            (Number(rearrangedCost) || calculatedWeightedCost()),
                        )}
                      </strong>
                    </span>
                  </div>
                </div>
              )}

              {/* Form Action Buttons */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-lg bg-green-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-green-700"
                >
                  <RefreshCw size={13} />
                  <span>Confirm Stock Update & Rearranged Prices</span>
                </button>
              </div>
            </form>
          )}
        </Card>
      )}

      {/* Main Parts Table Card */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="flex min-w-56 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-100">
            <Search size={16} className="text-slate-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search modification parts by name..."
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
            Showing <span className="font-bold text-slate-900">{filteredParts.length}</span> of{" "}
            {parts.length} parts
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] text-left text-sm">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3">Part name</th>
                <th className="px-5 py-3">Bought price</th>
                <th className="px-5 py-3">Sale price</th>
                <th className="px-5 py-3">Bought</th>
                <th className="px-5 py-3">Sold</th>
                <th className="px-5 py-3">In stock</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredParts.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-xs text-slate-400">
                    No modification parts matching &ldquo;{searchQuery}&rdquo;.
                  </td>
                </tr>
              )}
              {filteredParts.map((p) => {
                const left = p.bought - p.sold;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-900">{p.name}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">{rs(p.costPrice)}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">{rs(p.salePrice)}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">{p.bought}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">{p.sold}</td>
                    <td className="px-5 py-3.5 text-xs font-bold text-slate-900">{left}</td>
                    <td className="px-5 py-3.5">
                      <Status left={left} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            selectPart(p);
                            setPanelTab("restock");
                            setOpen(true);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="flex items-center gap-1 rounded-lg border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 transition hover:bg-green-100"
                          title="Restock & update prices"
                        >
                          <RefreshCw size={12} />
                          <span>Update Stock</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          title="Edit details"
                        >
                          <Edit2 size={13} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setPartToDelete(p)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          title="Delete part"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Direct Edit Part Modal */}
      {editPart && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Edit Modification Part</h3>
              <button
                onClick={() => setEditPart(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={saveDirectEdit} className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-slate-600">
                Part Name
                <input
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className={`${inputCls} mt-1`}
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-slate-600">
                  Bought Price (Rs.)
                  <input
                    required
                    type="number"
                    min="0"
                    value={editForm.costPrice}
                    onChange={(e) => setEditForm({ ...editForm, costPrice: e.target.value })}
                    className={`${inputCls} mt-1`}
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-600">
                  Sale Price (Rs.)
                  <input
                    required
                    type="number"
                    min="0"
                    value={editForm.salePrice}
                    onChange={(e) => setEditForm({ ...editForm, salePrice: e.target.value })}
                    className={`${inputCls} mt-1`}
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-slate-600">
                  Total Bought Quantity
                  <input
                    required
                    type="number"
                    min={editPart.sold}
                    value={editForm.bought}
                    onChange={(e) => setEditForm({ ...editForm, bought: e.target.value })}
                    className={`${inputCls} mt-1`}
                  />
                  <span className="mt-1 block text-[10px] text-slate-400">
                    Min {editPart.sold} ({editPart.sold} sold)
                  </span>
                </label>

                <div>
                  <span className="block text-xs font-semibold text-slate-600">Sold Quantity</span>
                  <div className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-500">
                    {editPart.sold} items sold
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditPart(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-green-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-green-700"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {partToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-100 text-red-600">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Delete Modification Part?</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-slate-900">&ldquo;{partToDelete.name}&rdquo;</span>{" "}
                  from inventory?
                </p>
              </div>
            </div>

            {partToDelete.sold > 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                  <AlertTriangle size={15} />
                  <span>Warning: Part has recorded sales</span>
                </div>
                <p className="mt-1">
                  {partToDelete.sold} item(s) of this part were sold in previous orders. Deleting this
                  part may remove it from inventory calculations.
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPartToDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={async () => {
                  setIsDeleting(true);
                  try {
                    await deleteModPart(partToDelete.id);
                    setPartToDelete(null);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="rounded-xl bg-red-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete Part"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
