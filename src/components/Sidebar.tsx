"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutGrid, Wrench, Bike, Receipt, History, BarChart3, Settings,
  HelpCircle, ChevronRight, LogOut,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";

const NAV = [
  { label: "Dashboard", href: "/", icon: LayoutGrid },
  { label: "Modification Parts", href: "/modification", icon: Wrench },
  { label: "Recondition Parts", href: "/recondition", icon: Bike },
  { label: "Record Sale", href: "/record-sale", icon: Receipt },
  { label: "Sales History", href: "/sales-history", icon: History },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200/70 bg-white p-4 lg:flex">
      <div className="mb-6 flex items-center gap-3 px-1">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-black border border-green-500/40 shadow-sm shadow-green-600/20">
          <Image
            src="/logo.jpg"
            alt="ARG Motors"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div>
          <p className="text-sm font-bold leading-tight text-slate-900">ARG Motors</p>
          <p className="text-[11px] font-semibold text-green-600">Born to Ride</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV.map(({ label, href, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={label}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-green-50 text-green-600" : "text-slate-600 hover:bg-slate-50"
                }`}
            >
              <Icon size={18} />
              <span className="flex-1">{label}</span>
            </Link>
          );
        })}
      </nav>

      <button className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-left hover:bg-slate-50">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-green-50 text-green-600">
          <HelpCircle size={16} />
        </span>
        <span className="flex-1">
          <span className="block text-xs font-semibold text-slate-800">Need help?</span>
          <span className="block text-[11px] text-slate-400">View simple guide</span>
        </span>
        <ChevronRight size={16} className="text-slate-400" />
      </button>

      <form action={logoutAction} className="mt-2">
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-xl border border-red-200/60 bg-red-50/40 p-2.5 text-left text-red-600 transition hover:bg-red-50"
        >
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-red-100 text-red-600">
            <LogOut size={14} />
          </span>
          <span className="flex-1 text-xs font-semibold">Log out</span>
        </button>
      </form>

      <p className="mt-3 text-center text-[11px] text-slate-400">ARG | spare parts v1.0</p>
    </aside>
  );
}