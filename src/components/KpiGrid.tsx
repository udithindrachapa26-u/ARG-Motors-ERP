import type { LucideIcon } from "lucide-react";
import Card from "./Card";

export type Kpi = {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
  tint: string;
};

export default function KpiGrid({ items }: { items: Kpi[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(({ label, value, note, icon: Icon, tint }) => (
        <Card key={label} className="flex items-start justify-between p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-400">{note}</p>
          </div>
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${tint}`}>
            <Icon size={18} />
          </span>
        </Card>
      ))}
    </div>
  );
}