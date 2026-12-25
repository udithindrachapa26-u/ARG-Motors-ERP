"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, ShieldCheck } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import NotificationDropdown from "@/components/NotificationDropdown";

const TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/modification": "Modification Parts",
  "/recondition": "Recondition Parts",
  "/record-sale": "Record Sale",
  "/sales-history": "Sales History",
  "/reports": "Reports",
  "/settings": "Settings",
};

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <header className="flex items-center justify-between gap-4 px-6 py-4 lg:px-8">
      <div>
        <p className="text-[11px] font-medium uppercase text-slate-400">
          {today}
        </p>
        <h1 className="text-xl font-bold text-slate-900">
          {TITLES[pathname ?? "/"] ?? "ARG | spare parts"}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <NotificationDropdown />

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-3 rounded-xl px-2 py-1 transition hover:bg-slate-100"
          >
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-green-500/40 bg-black shadow-sm">
              <Image
                src="/logo.jpg"
                alt="ARG Motors"
                fill
                className="object-cover"
              />
            </div>
            <span className="hidden text-left sm:block">
              <span className="block text-sm font-semibold text-slate-900">
                Arunalu Ruwanara
              </span>
              <span className="block text-[11px] font-medium text-green-600">Shop owner</span>
            </span>
            <ChevronDown size={16} className={`text-slate-400 transition ${menuOpen ? "rotate-180" : ""}`} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
              <div className="border-b border-slate-100 px-3 py-2.5">
                <p className="text-xs font-bold text-slate-900">Arunalu Ruwanara</p>
                <p className="text-[11px] text-slate-500">Shop Owner · Admin</p>
                <div className="mt-1 flex items-center gap-1.5 text-[10px] text-green-700">
                  <ShieldCheck size={12} className="text-green-600" />
                  <span>24h security token active</span>
                </div>
              </div>
              <form action={logoutAction} className="mt-1">
                <button
                  type="submit"
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={15} />
                  <span>Log out of system</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}