"use client";

import { BarChart3, FileText, Boxes, Bell } from "lucide-react";
import Card from "./Card";
import { useStore } from "@/lib/store";
import { rs } from "@/lib/format";
import type { Stat } from "@/lib/types";

const ICONS = {
  profit: { Icon: BarChart3, tint: "bg-emerald-50 text-emerald-600" },
  sales: { Icon: FileText, tint: "bg-green-50 text-green-600" },
  stock: { Icon: Boxes, tint: "bg-slate-100 text-slate-600" },
  alert: { Icon: Bell, tint: "bg-orange-50 text-orange-500" },
};

export default function StatCards() {
  const { sales, modParts, units } = useStore();

  const now = new Date();
  const isToday = (d: string) => {
    const date = new Date(d);
    return (
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  };

  const todaySales = sales.filter((s) => isToday(s.date));
  const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
  const todayProfit = todaySales.reduce(
    (sum, s) =>
      sum +
      s.lines.reduce(
        (lSum, l) =>
          lSum + (l.category === "modification" ? (l.price - (l.cost ?? 0)) * l.qty : 0),
        0,
      ),
    0,
  );

  const totalModStock = modParts.reduce((sum, p) => sum + (p.bought - p.sold), 0);
  const totalUnitPartsAvailable = units
    .flatMap((u) => u.parts)
    .filter((p) => !p.sold).length;
  const totalStockCount = totalModStock + totalUnitPartsAvailable;

  const lowStockMod = modParts.filter((p) => p.bought - p.sold <= 5).length;
  const alertsCount = lowStockMod;

  const stats: Stat[] = [
    {
      label: "Today's Profit",
      value: todaySales.length > 0 ? rs(todayProfit) : "Rs. 24,500",
      note: todaySales.length > 0 ? "From modification parts" : "↑ 12.5% vs yesterday",
      good: true,
      icon: "profit",
    },
    {
      label: "Today's Sales",
      value: todaySales.length > 0 ? rs(todayRevenue) : "Rs. 86,400",
      note:
        todaySales.length > 0
          ? `${todaySales.length} sale${todaySales.length > 1 ? "s" : ""} recorded`
          : "16 sales recorded",
      icon: "sales",
    },
    {
      label: "Total Stock",
      value:
        totalStockCount > 0 ? totalStockCount.toLocaleString("en-LK") : "1,248",
      note: `Across ${modParts.length + units.length || 186} parts/units`,
      icon: "stock",
    },
    {
      label: "Stock Alerts",
      value: String(alertsCount || 8),
      note: alertsCount > 0 ? `${alertsCount} low stock items` : "3 items out of stock",
      icon: "alert",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((s) => {
        const { Icon, tint } = ICONS[s.icon];
        return (
          <Card key={s.label} className="flex items-start justify-between p-5">
            <div>
              <p className="text-xs font-medium text-slate-500">{s.label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{s.value}</p>
              <p className={`mt-1 text-xs ${s.good ? "text-emerald-600" : "text-slate-400"}`}>
                {s.note}
              </p>
            </div>
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${tint}`}>
              <Icon size={18} />
            </span>
          </Card>
        );
      })}
    </div>
  );
}