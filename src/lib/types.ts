export type Stat = {
  label: string;
  value: string;
  note: string;
  good?: boolean;
  icon: "profit" | "sales" | "stock" | "alert";
};

export type Activity = {
  title: string;
  sub: string;
  amount: string;
  type: "sale" | "stock";
};

export type LowStockItem = { name: string; code: string; qty: number };

export type ModPart = {
  id: number;
  name: string;
  costPrice: number; // bought price
  salePrice: number;
  bought: number;
  sold: number;
};

export type Category = "modification" | "recondition";
export type PaymentMethod = "Cash" | "Koko" | "COD";

export type SaleLine = {
  category: Category;
  partId: number;
  unitId?: number;
  name: string;
  unitName?: string;
  qty: number;
  price: number;
  cost?: number;
};

export type Sale = {
  id: number;
  no: string;
  date: string;
  paymentMethod: PaymentMethod;
  lines: SaleLine[];
  total: number;
};

export type UnitPart = { id: number; name: string; price: number; sold: boolean };
export type Unit = { id: number; name: string; price: number; parts: UnitPart[] };

