"use client";

import Image from "next/image";
import { Printer, X } from "lucide-react";
import { rs } from "@/lib/format";
import type { Sale } from "@/lib/types";

export default function Receipt({ sale, onClose }: { sale: Sale; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-900/40 p-4">
      <div id="receipt" className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="text-center">
          <div className="relative mx-auto h-14 w-14 overflow-hidden rounded-2xl bg-black border border-green-500/40 shadow-sm">
            <Image
              src="/logo.jpg"
              alt="ARG Motors"
              fill
              className="object-cover"
            />
          </div>
          <h2 className="mt-2 text-base font-bold text-slate-900">ARG Motors</h2>
          <p className="text-[11px] font-semibold text-green-600">Born to Ride</p>
          <p className="mt-1 text-xs text-slate-400">Sale receipt {sale.no}</p>
          <p className="text-xs text-slate-400">{new Date(sale.date).toLocaleString("en-GB")}</p>
          <span className="mt-2 inline-block rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 text-[11px] font-bold text-green-700">
            Payment: {sale.paymentMethod || "Cash"}
          </span>
        </div>

        <ul className="my-5 divide-y divide-dashed divide-slate-200 border-y border-dashed border-slate-200">
          {sale.lines.map((l, i) => (
            <li key={i} className="flex items-start justify-between gap-3 py-2.5 text-xs">
              <span>
                <span className="block font-semibold text-slate-900">{l.name}</span>
                <span className="block text-slate-400">
                  {l.unitName ? `${l.unitName} · ` : ""}
                  {l.qty} × {rs(l.price)}
                </span>
              </span>
              <span className="font-semibold text-slate-900">{rs(l.qty * l.price)}</span>
            </li>
          ))}
        </ul>

        <div className="flex justify-between text-xs text-slate-500">
          <span>Payment method</span>
          <span className="font-semibold text-slate-800">{sale.paymentMethod || "Cash"}</span>
        </div>
        <div className="mt-1 flex justify-between text-sm font-bold text-slate-900">
          <span>Total</span>
          <span>{rs(sale.total)}</span>
        </div>
        <p className="mt-4 text-center text-[11px] text-slate-400">Thank you! Come again.</p>

        <div className="mt-5 flex gap-3 print:hidden">
          <button
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 py-2.5 text-xs font-semibold text-white shadow-sm shadow-green-600/30 hover:bg-green-700"
          >
            <Printer size={14} /> Print
          </button>
          <button
            onClick={onClose}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <X size={14} /> Close
          </button>
        </div>
      </div>
    </div>
  );
}