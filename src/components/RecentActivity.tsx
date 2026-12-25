"use client";

import Link from "next/link";
import { FileText, Package, Plus } from "lucide-react";
import Card from "./Card";
import { ACTIVITY } from "@/lib/mockData";
import { useStore } from "@/lib/store";
import { rs } from "@/lib/format";

export default function RecentActivity() {
  const { sales } = useStore();

  const items =
    sales.length > 0
      ? sales.slice(0, 3).map((s) => ({
          title: `Sale ${s.no}`,
          sub: `${s.lines.reduce((n, l) => n + l.qty, 0)} parts · ${new Date(s.date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`,
          amount: `+${rs(s.total)}`,
          type: "sale" as const,
        }))
      : ACTIVITY;

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Recent activity</h3>
          <p className="text-xs text-slate-500">Latest shop updates</p>
        </div>
        <Link href="/sales-history" className="text-xs font-semibold text-green-600 hover:text-green-700">View all</Link>
      </div>

      <ul className="mt-4 space-y-4">
        {items.map((a) => {
          const sale = a.type === "sale";
          return (
            <li key={a.title} className="flex items-center gap-3">
              <span className={`grid h-9 w-9 place-items-center rounded-lg ${sale ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>
                {sale ? <FileText size={16} /> : <Package size={16} />}
              </span>
              <span className="flex-1">
                <span className="block text-xs font-semibold text-slate-900">{a.title}</span>
                <span className="block text-[11px] text-slate-400">{a.sub}</span>
              </span>
              <span className="text-xs font-bold text-emerald-600">{a.amount}</span>
            </li>
          );
        })}
      </ul>

      <Link
        href="/record-sale"
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-green-200 bg-green-50/50 py-2.5 text-xs font-semibold text-green-600 hover:bg-green-50"
      >
        <Plus size={14} /> Record another sale
      </Link>
    </Card>
  );
}