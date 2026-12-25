"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  AlertTriangle,
  AlertCircle,
  Receipt,
  X,
  ChevronRight,
  Boxes,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { rs } from "@/lib/format";

type NotificationType = "out_of_stock" | "low_stock" | "sale";

type NotificationItem = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time?: string;
  badge: string;
  badgeColor: string;
  href: string;
  urgency: "high" | "medium" | "low";
};

export default function NotificationDropdown() {
  const { modParts, sales } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "stock" | "sales">("all");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Compute stock alerts
  const stockAlerts: NotificationItem[] = [];
  modParts.forEach((p) => {
    const left = p.bought - p.sold;
    if (left <= 0) {
      stockAlerts.push({
        id: `out-${p.id}`,
        type: "out_of_stock",
        title: p.name,
        message: "Out of stock! 0 items available. Needs immediate restock.",
        badge: "Out of Stock",
        badgeColor: "bg-red-50 text-red-600 border-red-200",
        href: "/modification",
        urgency: "high",
      });
    } else if (left <= 5) {
      stockAlerts.push({
        id: `low-${p.id}`,
        type: "low_stock",
        title: p.name,
        message: `Running low! Only ${left} item${left > 1 ? "s" : ""} remaining in stock.`,
        badge: `${left} Left`,
        badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
        href: "/modification",
        urgency: "medium",
      });
    }
  });

  // Format sale date pure and deterministic
  const formatSaleDate = (dateStr: string): string => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
    } catch {
      return "Recent";
    }
  };

  const saleAlerts: NotificationItem[] = sales.slice(0, 5).map((s) => {
    const qty = s.lines.reduce((acc, l) => acc + l.qty, 0);
    return {
      id: `sale-${s.id}`,
      type: "sale",
      title: `Sale ${s.no}`,
      message: `${qty} part${qty > 1 ? "s" : ""} sold for ${rs(s.total)} via ${s.paymentMethod || "Cash"}`,
      time: formatSaleDate(s.date),
      badge: s.paymentMethod || "Cash",
      badgeColor: "bg-green-50 text-green-700 border-green-200",
      href: "/sales-history",
      urgency: "low",
    };
  });

  const allNotifications = [...stockAlerts, ...saleAlerts];
  const highPriorityCount = stockAlerts.length;

  const displayList =
    activeTab === "stock"
      ? stockAlerts
      : activeTab === "sales"
      ? saleAlerts
      : allNotifications;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button with Badge */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="View notifications"
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
      >
        <Bell size={18} />
        {highPriorityCount > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white animate-pulse">
            {highPriorityCount}
          </span>
        ) : allNotifications.length > 0 ? (
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-green-500 ring-2 ring-white" />
        ) : null}
      </button>

      {/* Notifications Panel */}
      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white shadow-2xl backdrop-blur-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 p-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
                {allNotifications.length > 0 && (
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700">
                    {allNotifications.length}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Live stock alerts & sales activity
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="flex border-b border-slate-100 bg-slate-50/70 p-1.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`flex-1 rounded-lg py-1.5 transition ${
                activeTab === "all"
                  ? "bg-white text-green-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              All ({allNotifications.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("stock")}
              className={`flex-1 rounded-lg py-1.5 transition ${
                activeTab === "stock"
                  ? "bg-white text-green-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Stock ({stockAlerts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("sales")}
              className={`flex-1 rounded-lg py-1.5 transition ${
                activeTab === "sales"
                  ? "bg-white text-green-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              Sales ({saleAlerts.length})
            </button>
          </div>

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {displayList.length === 0 ? (
              <div className="p-8 text-center">
                <CheckCircle2 size={32} className="mx-auto text-green-500/80 mb-2" />
                <p className="text-xs font-semibold text-slate-700">All caught up!</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  No alerts in this category right now.
                </p>
              </div>
            ) : (
              displayList.map((item) => {
                const Icon =
                  item.type === "out_of_stock"
                    ? AlertTriangle
                    : item.type === "low_stock"
                    ? AlertCircle
                    : Receipt;

                const iconBg =
                  item.type === "out_of_stock"
                    ? "bg-red-100 text-red-600"
                    : item.type === "low_stock"
                    ? "bg-amber-100 text-amber-600"
                    : "bg-green-100 text-green-600";

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-start gap-3 p-3.5 transition hover:bg-slate-50"
                  >
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${iconBg}`}>
                      <Icon size={16} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-bold text-slate-900">
                          {item.title}
                        </span>
                        <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${item.badgeColor}`}>
                          {item.badge}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-2">
                        {item.message}
                      </p>
                      {item.time && (
                        <span className="mt-1 block text-[10px] text-slate-400">
                          {item.time}
                        </span>
                      )}
                    </div>
                    <ChevronRight size={14} className="text-slate-300 mt-1 shrink-0" />
                  </Link>
                );
              })
            )}
          </div>

          {/* Footer Quick Links */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 p-2.5 text-xs">
            <Link
              href="/modification"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold text-slate-600 transition hover:bg-white hover:text-green-700 hover:shadow-sm"
            >
              <Boxes size={14} />
              <span>Inventory</span>
            </Link>
            <Link
              href="/sales-history"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold text-slate-600 transition hover:bg-white hover:text-green-700 hover:shadow-sm"
            >
              <Receipt size={14} />
              <span>Sales History</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
