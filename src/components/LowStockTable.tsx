import Link from "next/link";
import { AlertTriangle, ChevronRight, Cog } from "lucide-react";
import Card from "./Card";
import { LOW_STOCK } from "@/lib/mockData";

export default function LowStockTable() {
  return (
    <Card>
      <div className="flex items-start justify-between p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-orange-50 text-orange-500">
            <AlertTriangle size={18} />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Stock needs attention</h3>
            <p className="text-xs text-slate-500">Restock these items soon to keep selling.</p>
          </div>
        </div>
        <Link href="/inventory" className="flex items-center gap-1 text-xs font-semibold text-green-600 hover:text-green-700">
          View inventory <ChevronRight size={14} />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              <th className="px-5 py-3">Part name</th>
              <th className="px-5 py-3">Part code</th>
              <th className="px-5 py-3">Available</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {LOW_STOCK.map((p) => {
              const out = p.qty === 0;
              return (
                <tr key={p.code}>
                  <td className="px-5 py-3.5">
                    <span className="flex items-center gap-3 text-xs font-semibold text-slate-900">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-400">
                        <Cog size={15} />
                      </span>
                      {p.name}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{p.code}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-700">{p.qty} units</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${out ? "bg-red-50 text-red-500" : "bg-orange-50 text-orange-600"}`}>
                      {out ? "Out of stock" : "Low stock"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      Restock
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}