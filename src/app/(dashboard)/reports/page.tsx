"use client";

import { useState } from "react";
import Image from "next/image";
import { Printer, Coins, Receipt, ShoppingBag, TrendingUp } from "lucide-react";
import Card from "@/components/Card";
import KpiGrid from "@/components/KpiGrid";
import { useStore } from "@/lib/store";
import { rs } from "@/lib/format";
import type { Category, SaleLine } from "@/lib/types";

const ym = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const sum = (ls: SaleLine[]) => ls.reduce((s, l) => s + l.price * l.qty, 0);
const qtyOf = (ls: SaleLine[]) => ls.reduce((s, l) => s + l.qty, 0);

export default function ReportsPage() {
    const { sales } = useStore();
    const [month, setMonth] = useState(() => ym(new Date()));

    const [y, m] = month.split("-").map(Number);
    const days = new Date(y, m, 0).getDate();
    const monthLabel = new Date(y, m - 1, 1).toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric",
    });

    const monthSales = sales.filter((s) => ym(new Date(s.date)) === month);
    const lines = monthSales.flatMap((s) =>
        s.lines.map((l) => ({ ...l, day: new Date(s.date).getDate() })),
    );
    const prevLines = sales
        .filter((s) => ym(new Date(s.date)) === ym(new Date(y, m - 2, 1)))
        .flatMap((s) => s.lines);

    const revenue = sum(lines);
    const prevRevenue = sum(prevLines);
    const change = prevRevenue ? Math.round(((revenue - prevRevenue) / prevRevenue) * 100) : null;
    const items = qtyOf(lines);
    const profit = lines
        .filter((l) => l.category === "modification")
        .reduce((s, l) => s + (l.price - (l.cost ?? 0)) * l.qty, 0);

    const cats = (["modification", "recondition"] as Category[]).map((c) => {
        const ls = lines.filter((l) => l.category === c);
        return { c, revenue: sum(ls), items: qtyOf(ls) };
    });

    const paymentMethods = (["Cash", "Koko", "COD"] as const).map((method) => {
        const matchingSales = monthSales.filter((s) => (s.paymentMethod || "Cash") === method);
        const methodRevenue = matchingSales.reduce((s, x) => s + x.total, 0);
        const count = matchingSales.length;
        const pct = revenue ? Math.round((methodRevenue / revenue) * 100) : 0;
        return { method, revenue: methodRevenue, count, pct };
    });

    const byDay = Array.from({ length: days }, (_, i) =>
        sum(lines.filter((l) => l.day === i + 1)),
    );
    const maxDay = Math.max(...byDay, 1);

    const top = Object.values(
        lines.reduce<Record<string, { name: string; category: Category; qty: number; revenue: number }>>(
            (acc, l) => {
                const k = `${l.category}:${l.name}`;
                acc[k] ??= { name: l.name, category: l.category, qty: 0, revenue: 0 };
                acc[k].qty += l.qty;
                acc[k].revenue += l.qty * l.price;
                return acc;
            },
            {},
        ),
    )
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

    return (
        <>
            <div className="flex flex-wrap items-end justify-between gap-4 print:hidden">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Monthly report</h2>
                    <p className="text-sm text-slate-500">Pick a month to see how the shop did.</p>
                </div>
                <div className="flex items-center gap-3">
                    <input
                        type="month"
                        value={month}
                        onChange={(e) => e.target.value && setMonth(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    />
                    <button
                        onClick={() => window.print()}
                        className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-green-600/30 hover:bg-green-700"
                    >
                        <Printer size={16} /> Print / Save PDF
                    </button>
                </div>
            </div>

            <div id="report" className="space-y-6">
                <Card className="flex items-center justify-between p-5">
                    <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-black border border-green-500/40 shadow-sm">
                            <Image
                                src="/logo.jpg"
                                alt="ARG Motors"
                                fill
                                className="object-cover"
                            />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-900">ARG Motors</p>
                            <p className="text-xs text-slate-400">Monthly sales report · Born to Ride</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">{monthLabel}</p>
                        <p className="text-xs text-slate-400">
                            Generated {new Date().toLocaleDateString("en-GB")}
                        </p>
                    </div>
                </Card>

                <KpiGrid
                    items={[
                        {
                            label: "Total sales",
                            value: rs(revenue),
                            note: change === null ? "No data last month" : `${change >= 0 ? "↑" : "↓"} ${Math.abs(change)}% vs last month`,
                            icon: Coins,
                            tint: "bg-green-50 text-green-600",
                        },
                        {
                            label: "Sales made",
                            value: String(monthSales.length),
                            note: monthSales.length ? `Avg ${rs(Math.round(revenue / monthSales.length))} per sale` : "No sales yet",
                            icon: Receipt,
                            tint: "bg-slate-100 text-slate-600",
                        },
                        {
                            label: "Items sold",
                            value: String(items),
                            note: `${cats[0].items} modification · ${cats[1].items} recondition`,
                            icon: ShoppingBag,
                            tint: "bg-orange-50 text-orange-500",
                        },
                        {
                            label: "Profit",
                            value: rs(profit),
                            note: "Modification parts only",
                            icon: TrendingUp,
                            tint: "bg-emerald-50 text-emerald-600",
                        },
                    ]}
                />

                <Card className="p-5">
                    <h3 className="text-sm font-bold text-slate-900">Daily sales</h3>
                    <p className="mb-4 text-xs text-slate-500">Revenue for each day of {monthLabel}</p>
                    <div className="flex h-40 items-end gap-1">
                        {byDay.map((v, i) => (
                            <div key={i} className="flex h-full flex-1 items-end" title={`Day ${i + 1}: ${rs(v)}`}>
                                <div
                                    className="w-full rounded-t bg-green-500/80"
                                    style={{ height: `${(v / maxDay) * 100}%`, minHeight: v ? 4 : 0 }}
                                />
                            </div>
                        ))}
                    </div>
                    <div className="mt-2 flex justify-between text-[11px] text-slate-400">
                        <span>1</span>
                        <span>{Math.ceil(days / 2)}</span>
                        <span>{days}</span>
                    </div>
                </Card>

                <div className="grid gap-4 lg:grid-cols-2">
                    <Card className="p-5">
                        <h3 className="text-sm font-bold text-slate-900">By category</h3>
                        <p className="mb-4 text-xs text-slate-500">Where the sales came from</p>
                        <div className="space-y-5">
                            {cats.map(({ c, revenue: r, items: n }) => {
                                const pct = revenue ? Math.round((r / revenue) * 100) : 0;
                                return (
                                    <div key={c}>
                                        <div className="flex justify-between text-xs">
                                            <span className="font-semibold capitalize text-slate-900">{c}</span>
                                            <span className="text-slate-500">{pct}%</span>
                                        </div>
                                        <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                                            <div
                                                className={`h-2 rounded-full ${c === "modification" ? "bg-green-500" : "bg-orange-400"}`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        <p className="mt-1.5 text-[11px] text-slate-400">
                                            {rs(r)} · {n} items
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </Card>

                    <Card className="p-5">
                        <h3 className="text-sm font-bold text-slate-900">By payment method</h3>
                        <p className="mb-4 text-xs text-slate-500">How customers paid this month</p>
                        <div className="space-y-5">
                            {paymentMethods.map(({ method, revenue: r, count, pct }) => {
                                const color =
                                    method === "Cash"
                                        ? "bg-green-500"
                                        : method === "Koko"
                                            ? "bg-purple-500"
                                            : "bg-amber-500";
                                const badgeStyle =
                                    method === "Cash"
                                        ? "border-green-200 bg-green-50 text-green-700"
                                        : method === "Koko"
                                            ? "border-purple-200 bg-purple-50 text-purple-700"
                                            : "border-amber-200 bg-amber-50 text-amber-700";
                                return (
                                    <div key={method}>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="flex items-center gap-2 font-semibold text-slate-900">
                                                <span className={`inline-block h-2 w-2 rounded-full ${color}`} />
                                                <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${badgeStyle}`}>
                                                    {method}
                                                </span>
                                            </span>
                                            <div className="text-right">
                                                <span className="font-bold text-slate-900">{rs(r)}</span>
                                                <span className="ml-1.5 text-[11px] text-slate-400">({pct}%)</span>
                                            </div>
                                        </div>
                                        <div className="mt-1.5 h-2 rounded-full bg-slate-100">
                                            <div
                                                className={`h-2 rounded-full ${color}`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        <p className="mt-1.5 text-[11px] text-slate-400">
                                            {count} {count === 1 ? "sale" : "sales"}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </Card>
                </div>

                <Card>
                    <div className="p-5">
                        <h3 className="text-sm font-bold text-slate-900">Top selling parts</h3>
                        <p className="text-xs text-slate-500">Best 5 parts by revenue this month</p>
                    </div>
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-y border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                                <th className="px-5 py-3">Part</th>
                                <th className="px-5 py-3">Category</th>
                                <th className="px-5 py-3">Qty</th>
                                <th className="px-5 py-3 text-right">Revenue</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {top.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-5 py-8 text-center text-xs text-slate-400">
                                        No sales recorded for this month.
                                    </td>
                                </tr>
                            )}
                            {top.map((t) => (
                                <tr key={`${t.category}:${t.name}`}>
                                    <td className="px-5 py-3 text-xs font-semibold text-slate-900">{t.name}</td>
                                    <td className="px-5 py-3 text-xs capitalize text-slate-500">{t.category}</td>
                                    <td className="px-5 py-3 text-xs text-slate-700">{t.qty}</td>
                                    <td className="px-5 py-3 text-right text-xs font-bold text-slate-900">{rs(t.revenue)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Card>
            </div>
        </>
    );
}