export const products = ["Товар А", "Товар Б"];
export const markets = ["Ozon", "WB"];
export type Receipt = {
  id: number;
  date: string;
  product: string;
  qty: number;
  price: number;
};
export type Sale = Receipt & {
  market: string;
  commission: number;
  logistics: number;
  ads: number;
};
export type Lot = Omit<Receipt, "product" | "id"> & {
  sale: number;
  lot: number;
};
export type Summary = {
  kind: string;
  name: string;
  units: number;
  revenue: number;
  cost: number;
  commission: number;
  logistics: number;
  ads: number;
  expenses: number;
  profit: number;
  margin: number | null;
};

export type SaleDetails = Sale & {
  lots: Lot[];
  cost: number;
  expenses: number;
  revenue: number;
  profit: number;
};
export type Report = {
  rows: Summary[];
  stock: { product: string; qty: number; value: number }[];
  receipts: Receipt[];
  sales: SaleDetails[];
  lots: Lot[];
};
