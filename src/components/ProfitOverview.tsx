"use client";

import { useState } from "react";
import Card from "./Card";
import { PROFIT } from "@/lib/mockData";
import { rs } from "@/lib/format";
import { useStore } from "@/lib/store";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Chart() {
  const w = 480, h = 140, max = 600;
  const pts = PROFIT.map((v, i) => [(i / (PROFIT.length - 1)) * w, h - (v / max) * h]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;
  const [lx, ly] = pts[pts.length - 1];

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-36 w-full overflow-visible" preserveAspectRatio="none">
        <defs>
          <linearGradient id="profitFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#16a34a" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#16a34a" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1="0" x2={w} y1={(h / 3) * i} y2={(h / 3) * i} stroke="#e2e8f0" strokeDasharray="3 4" />
        ))}
        <path d={area} fill="url(#profitFill)" />
        <path d={line} fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={lx} cy={ly} r="5" fill="#fff" stroke="#16a34a" strokeWidth="2.5" />
      </svg>
      <div className="mt-2 flex justify-between text-[11px] text-slate-400">
        {DAYS.map((d) => <span key={d}>{d}</span>)}
      </div>
    </div>
  );
}

export default function ProfitOverview() {
  const { sales } = useStore();
  const [range, setRange] = useState("7 days");

  const totalModProfit = sales.reduce(
    (sum, s) =>
      sum +
      s.lines.reduce(
        (lSum, l) =>
          lSum + (l.category === "modification" ? (l.price - (l.cost ?? 0)) * l.qty : 0),
        0,
      ),
    0,
  );
  const displayProfit = totalModProfit > 0 ? rs(totalModProfit) : "Rs. 284,640";

  return (
    <Card className="p-5 lg:col-span-2">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Profit overview</h3>
          <p className="text-xs text-slate-500">Sales profit for the last {range}</p>
        </div>
        <select
          value={range}
          onChange={(e) => setRange(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600"
        >
          <option>7 days</option>
          <option>30 days</option>
          <option>90 days</option>
        </select>
      </div>

      <p className="mt-4 text-[11px] text-slate-400">Total profit</p>
      <div className="mb-4 flex items-center gap-2">
        <span className="text-2xl font-bold text-slate-900">{displayProfit}</span>
        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600">
          ↗ 8.4%
        </span>
      </div>

      <Chart />
    </Card>
  );
}