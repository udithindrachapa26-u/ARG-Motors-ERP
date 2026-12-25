"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "./supabase";
import type { ModPart, Unit, Sale, SaleLine, PaymentMethod } from "./types";

type ModPartDbRow = {
  id: number;
  name: string;
  cost_price: number | string;
  sale_price: number | string;
  bought: number;
  sold: number;
};

type UnitPartDbRow = {
  id: number;
  name: string;
  price: number | string;
  sold: boolean;
};

type UnitDbRow = {
  id: number;
  name: string;
  price: number | string;
  unit_parts: UnitPartDbRow[];
};

type SaleItemDbRow = {
  category: "modification" | "recondition";
  mod_part_id?: number | null;
  unit_part_id?: number | null;
  name: string;
  unit_name?: string | null;
  qty: number;
  price: number | string;
  cost?: number | string | null;
};

type SaleDbRow = {
  id: number;
  sale_no: number | string;
  created_at: string;
  payment_method?: string | null;
  total: number | string;
  sale_items: SaleItemDbRow[];
};

type Store = {
  modParts: ModPart[];
  units: Unit[];
  sales: Sale[];
  addModPart: (p: Omit<ModPart, "id" | "sold">) => Promise<void>;
  updateModPart: (id: number, p: Partial<Omit<ModPart, "id">>) => Promise<void>;
  deleteModPart: (id: number) => Promise<void>;
  addUnit: (u: Omit<Unit, "id">) => Promise<void>;
  deleteUnit: (id: number) => Promise<void>;
  recordSale: (lines: SaleLine[], paymentMethod?: PaymentMethod) => Promise<Sale>;
};

const Ctx = createContext<Store | null>(null);

// DB rows (snake_case) -> app types (camelCase)
const toModPart = (r: ModPartDbRow): ModPart => ({
  id: r.id,
  name: r.name,
  costPrice: Number(r.cost_price),
  salePrice: Number(r.sale_price),
  bought: r.bought,
  sold: r.sold,
});

const toUnit = (u: UnitDbRow): Unit => ({
  id: u.id,
  name: u.name,
  price: Number(u.price),
  parts: [...(u.unit_parts || [])]
    .sort((a, b) => a.id - b.id)
    .map((p) => ({ id: p.id, name: p.name, price: Number(p.price), sold: p.sold })),
});

const toSale = (s: SaleDbRow): Sale => ({
  id: s.id,
  no: `#${s.sale_no}`,
  date: s.created_at,
  paymentMethod: (s.payment_method as PaymentMethod) || "Cash",
  total: Number(s.total),
  lines: (s.sale_items || []).map(
    (i): SaleLine => ({
      category: i.category,
      partId: (i.mod_part_id ?? i.unit_part_id) || 0,
      name: i.name,
      unitName: i.unit_name ?? undefined,
      qty: i.qty,
      price: Number(i.price),
      cost: i.cost == null ? undefined : Number(i.cost),
    }),
  ),
});

export function StoreProvider({ children }: { children: ReactNode }) {
  const [modParts, setModParts] = useState<ModPart[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const [mp, un, sl] = await Promise.all([
      supabase.from("modification_parts").select("*").order("id"),
      supabase.from("units").select("*, unit_parts(*)").order("id", { ascending: false }),
      supabase.from("sales").select("*, sale_items(*)").order("created_at", { ascending: false }),
    ]);
    const err = mp.error ?? un.error ?? sl.error;
    if (err) return setError(err.message);
    setError(null);
    setModParts(((mp.data as unknown as ModPartDbRow[]) ?? []).map(toModPart));
    setUnits(((un.data as unknown as UnitDbRow[]) ?? []).map(toUnit));
    setSales(((sl.data as unknown as SaleDbRow[]) ?? []).map(toSale));
  }, []);

  useEffect(() => {
    let ignore = false;
    async function init() {
      const [mp, un, sl] = await Promise.all([
        supabase.from("modification_parts").select("*").order("id"),
        supabase.from("units").select("*, unit_parts(*)").order("id", { ascending: false }),
        supabase.from("sales").select("*, sale_items(*)").order("created_at", { ascending: false }),
      ]);
      if (ignore) return;
      const err = mp.error ?? un.error ?? sl.error;
      if (err) return setError(err.message);
      setError(null);
      setModParts(((mp.data as unknown as ModPartDbRow[]) ?? []).map(toModPart));
      setUnits(((un.data as unknown as UnitDbRow[]) ?? []).map(toUnit));
      setSales(((sl.data as unknown as SaleDbRow[]) ?? []).map(toSale));
    }
    init();
    return () => {
      ignore = true;
    };
  }, []);

  const fail = (e: unknown) =>
    alert(e instanceof Error ? e.message : "Something went wrong. Please try again.");

  const addModPart: Store["addModPart"] = async (p) => {
    const { error } = await supabase.from("modification_parts").insert({
      name: p.name,
      cost_price: p.costPrice,
      sale_price: p.salePrice,
      bought: p.bought,
    });
    if (error) return fail(error);
    await refresh();
  };

  const updateModPart: Store["updateModPart"] = async (id, p) => {
    const payload: Record<string, unknown> = {};
    if (p.name !== undefined) payload.name = p.name;
    if (p.costPrice !== undefined) payload.cost_price = p.costPrice;
    if (p.salePrice !== undefined) payload.sale_price = p.salePrice;
    if (p.bought !== undefined) payload.bought = p.bought;
    if (p.sold !== undefined) payload.sold = p.sold;

    const { error } = await supabase
      .from("modification_parts")
      .update(payload)
      .eq("id", id);
    if (error) return fail(error);

    setModParts((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              ...(p.name !== undefined ? { name: p.name } : {}),
              ...(p.costPrice !== undefined ? { costPrice: p.costPrice } : {}),
              ...(p.salePrice !== undefined ? { salePrice: p.salePrice } : {}),
              ...(p.bought !== undefined ? { bought: p.bought } : {}),
              ...(p.sold !== undefined ? { sold: p.sold } : {}),
            }
          : item,
      ),
    );
    await refresh();
  };

  const deleteModPart: Store["deleteModPart"] = async (id) => {
    const { error } = await supabase
      .from("modification_parts")
      .delete()
      .eq("id", id);
    if (error) return fail(error);
    setModParts((prev) => prev.filter((item) => item.id !== id));
    await refresh();
  };

  const addUnit: Store["addUnit"] = async (u) => {
    const { data, error } = await supabase
      .from("units")
      .insert({ name: u.name, price: u.price })
      .select("id")
      .single();
    if (error) return fail(error);
    if (u.parts.length) {
      const { error: e2 } = await supabase
        .from("unit_parts")
        .insert(u.parts.map((p) => ({ unit_id: data.id, name: p.name, price: p.price })));
      if (e2) return fail(e2);
    }
    await refresh();
  };

  const deleteUnit: Store["deleteUnit"] = async (id) => {
    const { error: pErr } = await supabase
      .from("unit_parts")
      .delete()
      .eq("unit_id", id);
    if (pErr) console.warn("Failed deleting unit_parts:", pErr.message);

    const { error } = await supabase
      .from("units")
      .delete()
      .eq("id", id);
    if (error) return fail(error);
    setUnits((prev) => prev.filter((u) => u.id !== id));
    await refresh();
  };

  const recordSale: Store["recordSale"] = async (lines, paymentMethod = "Cash") => {
    const { data: saleId, error } = await supabase.rpc("record_sale", {
      items: lines.map((l) => ({ category: l.category, part_id: l.partId, qty: l.qty })),
    });
    if (error) throw new Error(error.message);

    if (paymentMethod) {
      try {
        await supabase
          .from("sales")
          .update({ payment_method: paymentMethod })
          .eq("id", saleId);
      } catch (err) {
        console.warn("Could not save payment_method column to sales:", err);
      }
    }

    const { data, error: e2 } = await supabase
      .from("sales")
      .select("*, sale_items(*)")
      .eq("id", saleId)
      .single();
    if (e2) throw new Error(e2.message);

    await refresh(); // stock + KPIs update
    const sale = toSale(data as unknown as SaleDbRow);
    if (paymentMethod) sale.paymentMethod = paymentMethod;
    return sale;
  };

  if (error) {
    return <div className="p-8 text-sm text-red-600">Could not load data: {error}</div>;
  }

  return (
    <Ctx.Provider
      value={{
        modParts,
        units,
        sales,
        addModPart,
        updateModPart,
        deleteModPart,
        addUnit,
        deleteUnit,
        recordSale,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}