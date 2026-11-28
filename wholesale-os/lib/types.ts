export type CustomerType = "wholesale" | "retail";
export type LeadStatus = "new" | "processing" | "confirmed" | "rejected" | "completed";
export type OrderStatus = "new" | "processing" | "confirmed" | "completed" | "cancelled";
export type MovementType = "in" | "out" | "adjust" | "return" | "sale" | "purchase";
export type PaymentMethod = "cash" | "card" | "transfer" | "other";

export interface Product {
  id: string; sku: string; name: string; category: string; description: string;
  wholesalePrice: number; retailPrice: number; costPrice: number; discount: number;
  color: string; sizes: string[]; stockBySize: Record<string, number>;
  published: boolean; image: string; createdAt: string;
}
export interface Customer {
  id: string; name: string; phone: string; type: CustomerType; city: string;
  notes: string; createdAt: string;
}
export interface Lead {
  id: string; number: string; customerId: string; productId: string; sku: string;
  productName: string; qty: number; size: string; unitPrice: number; total: number;
  city: string; delivery: boolean; message: string; status: LeadStatus; createdAt: string;
}
export interface OrderItem {
  productId: string; sku: string; name: string; size: string; qty: number;
  unitPrice: number; costPrice: number;
}
export interface Order {
  id: string; number: string; customerId: string; leadId?: string; items: OrderItem[];
  total: number; status: OrderStatus; city: string; createdAt: string; confirmedAt?: string;
}
export interface Payment {
  id: string; customerId: string; orderId?: string; amount: number; method: PaymentMethod;
  comment: string; createdAt: string; kind: "payment" | "refund";
}
export interface Expense {
  id: string; title: string; category: string; amount: number; date: string;
  method: PaymentMethod; comment: string; createdBy: string;
}
export interface Purchase {
  id: string; supplier: string; productId: string; sku: string; productName: string;
  size: string; qty: number; unitCost: number; total: number; date: string;
}
export interface Movement {
  id: string; productId: string; sku: string; size: string; qty: number;
  type: MovementType; ref: string; createdAt: string; comment: string;
}
export interface Note { id: string; customerId: string; text: string; createdAt: string; author: string }
export interface ActivityLog { id: string; text: string; createdAt: string }

export interface DBState {
  products: Product[]; customers: Customer[]; leads: Lead[]; orders: Order[];
  payments: Payment[]; expenses: Expense[]; purchases: Purchase[];
  movements: Movement[]; notes: Note[]; logs: ActivityLog[];
  seq: { lead: number; order: number };
}

export const CATEGORIES = ["Пуховики", "Куртки", "Брюки", "Костюмы", "Толстовки", "Футболки"];
export const EXPENSE_CATEGORIES = ["Аренда", "Зарплаты", "Доставка", "Транспорт", "Коммунальные", "Реклама", "Налоги и комиссии", "Прочие"];
export const DELIVERY_CITIES = ["Хасавюрт", "Махачкала", "Грозный", "Нальчик", "Владикавказ", "Пятигорск", "Дербент", "Москва", "Другая"];

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const fmt = (n: number) => new Intl.NumberFormat("ru-RU").format(Math.round(n)) + " ₽";
export const stockOf = (p: Product) => Object.values(p.stockBySize).reduce((a, b) => a + b, 0);
export const isSaleStatus = (s: OrderStatus) => s === "confirmed" || s === "completed";
