import type { Stat, Activity, LowStockItem, ModPart, Unit, Sale, SaleLine } from "./types";

export const STATS: Stat[] = [
  { label: "Today's Profit", value: "Rs. 24,500", note: "↑ 12.5% from yesterday", good: true, icon: "profit" },
  { label: "Today's Sales", value: "Rs. 86,400", note: "16 sales recorded", icon: "sales" },
  { label: "Total Stock", value: "1,248", note: "Across 186 parts", icon: "stock" },
  { label: "Stock Alerts", value: "8", note: "3 items out of stock", icon: "alert" },
];

export const ACTIVITY: Activity[] = [
  { title: "Sale #1048", sub: "5 parts · 10:12 AM", amount: "+Rs. 8,600", type: "sale" },
  { title: "Sale #1047", sub: "1 part · 9:18 AM", amount: "+Rs. 2,450", type: "sale" },
  { title: "Stock added", sub: "Drive Chain · 8:45 AM", amount: "+12 units", type: "stock" },
];

export const LOW_STOCK: LowStockItem[] = [
  { name: "Front Brake Pads", code: "BRK-1042", qty: 2 },
  { name: "NGK Spark Plug", code: "SPK-2011", qty: 0 },
  { name: "Clutch Cable", code: "CBL-0045", qty: 3 },
  { name: "Oil Filter", code: "FLT-3020", qty: 4 },
];

export const PROFIT: number[] = [140, 230, 190, 260, 210, 320, 290, 400, 350, 430, 390, 500];

export const MOD_PARTS: ModPart[] = [
  { id: 1, name: "Handle Bar (Chrome)", costPrice: 3200, salePrice: 4500, bought: 20, sold: 12 },
  { id: 2, name: "LED Headlight", costPrice: 2600, salePrice: 3800, bought: 15, sold: 15 },
  { id: 3, name: "Alloy Footrest", costPrice: 1400, salePrice: 2200, bought: 30, sold: 9 },
];

export const UNITS: Unit[] = [
  {
    id: 1,
    name: "Honda CD 125 (2012)",
    price: 85000,
    parts: [
      { id: 1, name: "Engine Block", price: 28000, sold: true },
      { id: 2, name: "Fuel Tank", price: 6500, sold: false },
      { id: 3, name: "Front Fork", price: 9000, sold: false },
    ],
  },
  {
    id: 2,
    name: "Bajaj Pulsar 150 (2015)",
    price: 120000,
    parts: [
      { id: 1, name: "Rear Swingarm", price: 7500, sold: false },
      { id: 2, name: "Meter Panel", price: 5200, sold: true },
    ],
  },

];

const mk = (id: number, date: string, lines: SaleLine[], paymentMethod: "Cash" | "Koko" | "COD" = "Cash"): Sale => ({
  id,
  no: `#${1040 + id}`,
  date,
  paymentMethod,
  lines,
  total: lines.reduce((s, l) => s + l.price * l.qty, 0),
});

export const SALES: Sale[] = [
  mk(1, "2026-10-12T09:30:00", [
    { category: "modification", partId: 1, name: "Handle Bar (Chrome)", qty: 2, price: 4500, cost: 3200 },
  ], "Cash"),
  mk(2, "2026-10-21T14:10:00", [
    { category: "recondition", partId: 1, unitId: 1, name: "Engine Block", unitName: "Honda CD 125 (2012)", qty: 1, price: 28000 },
  ], "Koko"),
  mk(3, "2026-10-27T11:45:00", [
    { category: "modification", partId: 2, name: "LED Headlight", qty: 3, price: 3800, cost: 2600 },
  ], "COD"),
  mk(4, "2026-11-02T10:05:00", [
    { category: "modification", partId: 3, name: "Alloy Footrest", qty: 4, price: 2200, cost: 1400 },
    { category: "modification", partId: 1, name: "Handle Bar (Chrome)", qty: 1, price: 4500, cost: 3200 },
  ], "Cash"),
  mk(5, "2026-11-04T16:20:00", [
    { category: "recondition", partId: 2, unitId: 2, name: "Meter Panel", unitName: "Bajaj Pulsar 150 (2015)", qty: 1, price: 5200 },
  ], "Koko"),
  mk(6, "2026-11-06T09:15:00", [
    { category: "modification", partId: 2, name: "LED Headlight", qty: 2, price: 3800, cost: 2600 },
  ], "COD"),
  mk(7, "2026-11-09T12:40:00", [
    { category: "modification", partId: 1, name: "Handle Bar (Chrome)", qty: 3, price: 4500, cost: 3200 },
    { category: "modification", partId: 3, name: "Alloy Footrest", qty: 2, price: 2200, cost: 1400 },
  ], "Cash"),
];