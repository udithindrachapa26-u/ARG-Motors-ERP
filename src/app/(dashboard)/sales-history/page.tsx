"use client";

import { useState } from "react";
import { Search, Eye, Receipt as ReceiptIcon, Coins, ShoppingBag, TrendingUp } from "lucide-react";
import Card from "@/components/Card";
import KpiGrid from "@/components/KpiGrid";
import Receipt from "@/components/Receipt";
import { useStore } from "@/lib/store";
import { rs } from "@/lib/format";
import type { Sale } from "@/lib/types";

const PAGE = 20;
const field =
    "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100";

export default function SalesHistoryPage() {
    const { sales } = useStore();
    const [rangeKey, setRangeKey] = useState("all");
    const [cat, setCat] = useState("all");
    const [payMethod, setPayMethod] = useState("all");
    const [query, setQuery] = useState("");
    const [limit, setLimit] = useState(PAGE);
    const [selected, setSelected] = useState<Sale | null>(null);

    // Last 3 months: this month, last month, 2 months ago
    const now = new Date();
    const monthStart = (back: number) => new Date(now.getFullYear(), now.getMonth() - back, 1);
    const ranges = [
        { key: "all", label: "Last 3 months", from: monthStart(2), to: monthStart(-1) },
        ...[0, 1, 2].map((i) => ({
            key: String(i),
            label: monthStart(i).toLocaleDateString("en-GB", { month: "long", year: "numeric" }),
            from: monthStart(i),
            to: monthStart(i - 1),
        })),
    ];
    const range = ranges.find((r) => r.key === rangeKey) ?? ranges[0];

    const q = query.trim().toLowerCase();
    const filtered = sales.filter((s) => {
        const d = new Date(s.date);
        if (d < range.from || d >= range.to) return false;
        if (cat !== "all" && !s.lines.some((l) => l.category === cat)) return false;
        if (payMethod !== "all" && (s.paymentMethod || "Cash") !== payMethod) return false;
        if (
            q &&
            !(
                s.no.toLowerCase().includes(q) ||
                (s.paymentMethod && s.paymentMethod.toLowerCase().includes(q)) ||
                s.lines.some(
                    (l) => l.name.toLowerCase().includes(q) || l.unitName?.toLowerCase().includes(q),
                )
            )
        )
            return false;
        return true;
    });

    const revenue = filtered.reduce((s, x) => s + x.total, 0);
    const items = filtered.reduce((s, x) => s + x.lines.reduce((n, l) => n + l.qty, 0), 0);
    const shown = filtered.slice(0, limit);
    const reset = () => setLimit(PAGE);

    return (
        <>
            <div>
                <h2 className="text-2xl font-bold text-slate-900">Sales history</h2>
                <p className="text-sm text-slate-500">
                    Every sale from the last 3 months. Open a sale to see its receipt.
                </p>
            </div>

            <KpiGrid
                items={[
                    { label: "Sales made", value: String(filtered.length), note: range.label, icon: ReceiptIcon, tint: "bg-slate-100 text-slate-600" },
                    { label: "Total sales", value: rs(revenue), note: "Selected sales", icon: Coins, tint: "bg-green-50 text-green-600" },
                    { label: "Items sold", value: String(items), note: "Across all sales", icon: ShoppingBag, tint: "bg-orange-50 text-orange-500" },
                    {
                        label: "Average sale",
                        value: rs(filtered.length ? Math.round(revenue / filtered.length) : 0),
                        note: "Per sale",
                        icon: TrendingUp,
                        tint: "bg-emerald-50 text-emerald-600",
                    },
                ]}
            />

            <Card>
                <div className="flex flex-wrap items-center gap-3 p-5">
                    <div className="flex min-w-56 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-100">
                        <Search size={16} className="text-slate-400" />
                        <input
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                reset();
                            }}
                            placeholder="Search sale no, part or unit..."
                            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                        />
                    </div>
                    <select
                        value={rangeKey}
                        onChange={(e) => {
                            setRangeKey(e.target.value);
                            reset();
                        }}
                        className={field}
                    >
                        {ranges.map((r) => (
                            <option key={r.key} value={r.key}>{r.label}</option>
                        ))}
                    </select>
                    <select
                        value={cat}
                        onChange={(e) => {
                            setCat(e.target.value);
                            reset();
                        }}
                        className={field}
                    >
                        <option value="all">All categories</option>
                        <option value="modification">Modification</option>
                        <option value="recondition">Recondition</option>
                    </select>
                    <select
                        value={payMethod}
                        onChange={(e) => {
                            setPayMethod(e.target.value);
                            reset();
                        }}
                        className={field}
                    >
                        <option value="all">All payment methods</option>
                        <option value="Cash">Cash</option>
                        <option value="Koko">Koko</option>
                        <option value="COD">COD</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead>
                            <tr className="border-y border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                                <th className="px-5 py-3">Sale</th>
                                <th className="px-5 py-3">Date</th>
                                <th className="px-5 py-3">Items</th>
                                <th className="px-5 py-3">Category</th>
                                <th className="px-5 py-3">Payment</th>
                                <th className="px-5 py-3 text-right">Total</th>
                                <th className="px-5 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {shown.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-5 py-10 text-center text-xs text-slate-400">
                                        No sales found for these filters.
                                    </td>
                                </tr>
                            )}
                            {shown.map((s) => {
                                const cats = [...new Set(s.lines.map((l) => l.category))];
                                const qty = s.lines.reduce((n, l) => n + l.qty, 0);
                                const rest = s.lines.length - 1;
                                const pm = s.paymentMethod || "Cash";
                                const pmBadge =
                                    pm === "Koko"
                                        ? "bg-purple-50 text-purple-700 border-purple-200"
                                        : pm === "COD"
                                        ? "bg-amber-50 text-amber-700 border-amber-200"
                                        : "bg-green-50 text-green-700 border-green-200";
                                return (
                                    <tr key={s.id} className="hover:bg-slate-50/60">
                                        <td className="px-5 py-3.5 text-xs font-bold text-slate-900">{s.no}</td>
                                        <td className="px-5 py-3.5 text-xs text-slate-500">
                                            {new Date(s.date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-slate-700">
                                            <span className="font-semibold text-slate-900">{s.lines[0]?.name}</span>
                                            {rest > 0 && <span className="text-slate-400"> +{rest} more</span>}
                                            <span className="block text-[11px] text-slate-400">{qty} items</span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex gap-1.5">
                                                {cats.map((c) => (
                                                    <span
                                                        key={c}
                                                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${c === "modification" ? "bg-green-50 text-green-600" : "bg-orange-50 text-orange-600"
                                                            }`}
                                                    >
                                                        {c}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-bold ${pmBadge}`}>
                                                {pm}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-right text-xs font-bold text-slate-900">{rs(s.total)}</td>
                                        <td className="px-5 py-3.5 text-right">
                                            <button
                                                onClick={() => setSelected(s)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                <Eye size={14} /> View
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {filtered.length > limit && (
                    <div className="border-t border-slate-100 p-4 text-center">
                        <button
                            onClick={() => setLimit(limit + PAGE)}
                            className="rounded-lg border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Show more ({filtered.length - limit} left)
                        </button>
                    </div>
                )}
            </Card>

            {selected && <Receipt sale={selected} onClose={() => setSelected(null)} />}
        </>
    );
}