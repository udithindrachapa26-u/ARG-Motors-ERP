import Link from "next/link";
import { Plus } from "lucide-react";
import StatCards from "@/components/StatCards";
import ProfitOverview from "@/components/ProfitOverview";
import RecentActivity from "@/components/RecentActivity";
import LowStockTable from "@/components/LowStockTable";

export default function DashboardPage() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Here&apos;s your shop at a glance
          </h2>
          <p className="text-sm text-slate-500">
            Everything looks good, but{" "}
            <span className="font-medium text-green-600">
              8 parts need your attention.
            </span>
          </p>
        </div>

        <Link
          href="/record-sale"
          className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-green-600/30 transition hover:bg-green-700"
        >
          <Plus size={16} /> Record a sale
        </Link>
      </div>

      <StatCards />

      <div className="grid gap-4 lg:grid-cols-3">
        <ProfitOverview />
        <RecentActivity />
      </div>

      <LowStockTable />
    </>
  );
}