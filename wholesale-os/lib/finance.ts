import type { DBState, Order, Payment } from "./types";
import { isSaleStatus } from "./types";

export interface Report {
  from: string; to: string;
  revenue: number; received: number; refunds: number; cogs: number;
  grossProfit: number; expenses: number; netProfit: number;
  purchasesTotal: number; purchasesQty: number;
  salesCount: number; paymentsCount: number;
  debtNow: number; debtAtEnd: number; debtors: { customerId: string; name: string; phone: string; debt: number; lastPayment?: string }[];
  debtorsCount: number;
  byDay: { date: string; revenue: number; received: number }[];
  prevRevenue: number; prevReceived: number; prevNet: number;
  hasData: boolean;
}

const inRange = (iso: string, from: string, to: string) => iso.slice(0, 10) >= from.slice(0, 10) && iso.slice(0, 10) <= to.slice(0, 10);

export function customerDebt(state: DBState, customerId: string, asOf?: string): number {
  const ordersTotal = state.orders
    .filter((o) => o.customerId === customerId && isSaleStatus(o.status) && (!asOf || (o.confirmedAt ?? o.createdAt) <= asOf))
    .reduce((s, o) => s + o.total, 0);
  const paid = state.payments
    .filter((p) => p.customerId === customerId && (!asOf || p.createdAt <= asOf))
    .reduce((s, p) => s + (p.kind === "refund" ? -p.amount : p.amount), 0);
  return Math.max(0, ordersTotal - paid);
}

export function orderPaid(state: DBState, orderId: string): number {
  return state.payments
    .filter((p) => p.orderId === orderId)
    .reduce((s, p) => s + (p.kind === "refund" ? -p.amount : p.amount), 0);
}

export function buildReport(state: DBState, from: string, to: string): Report {
  const sales = state.orders.filter((o) => isSaleStatus(o.status) && inRange(o.confirmedAt ?? o.createdAt, from, to));
  const revenue = sales.reduce((s, o) => s + o.total, 0);
  const cogs = sales.reduce((s, o) => s + o.items.reduce((a, i) => a + i.costPrice * i.qty, 0), 0);
  const pays = state.payments.filter((p) => inRange(p.createdAt, from, to));
  const receivedGross = pays.filter((p) => p.kind === "payment").reduce((s, p) => s + p.amount, 0);
  const refunds = pays.filter((p) => p.kind === "refund").reduce((s, p) => s + p.amount, 0);
  const received = receivedGross - refunds;
  const expenses = state.expenses.filter((e) => inRange(e.date, from, to)).reduce((s, e) => s + e.amount, 0);
  const grossProfit = revenue - cogs;
  const netProfit = grossProfit - expenses;
  const purchases = state.purchases.filter((p) => inRange(p.date, from, to));
  const purchasesTotal = purchases.reduce((s, p) => s + p.total, 0);
  const purchasesQty = purchases.reduce((s, p) => s + p.qty, 0);

  const debtors = state.customers
    .map((c) => {
      const debt = customerDebt(state, c.id);
      const last = state.payments.filter((p) => p.customerId === c.id && p.kind === "payment")
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
      return { customerId: c.id, name: c.name, phone: c.phone, debt, lastPayment: last?.createdAt };
    })
    .filter((d) => d.debt > 0)
    .sort((a, b) => b.debt - a.debt);

  const days: Report["byDay"] = [];
  const start = new Date(from); const end = new Date(to);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const day = d.toISOString().slice(0, 10);
    days.push({
      date: day,
      revenue: sales.filter((o) => (o.confirmedAt ?? o.createdAt).slice(0, 10) === day).reduce((s, o) => s + o.total, 0),
      received: pays.filter((p) => p.createdAt.slice(0, 10) === day)
        .reduce((s, p) => s + (p.kind === "refund" ? -p.amount : p.amount), 0),
    });
  }

  // Previous analogous period
  const lenMs = new Date(to).getTime() - new Date(from).getTime();
  const prevTo = new Date(new Date(from).getTime() - 86400000).toISOString().slice(0, 10);
  const prevFrom = new Date(new Date(prevTo).getTime() - lenMs).toISOString().slice(0, 10);
  const prevSales = state.orders.filter((o) => isSaleStatus(o.status) && inRange(o.confirmedAt ?? o.createdAt, prevFrom, prevTo));
  const prevRevenue = prevSales.reduce((s, o) => s + o.total, 0);
  const prevCogs = prevSales.reduce((s, o) => s + o.items.reduce((a, i) => a + i.costPrice * i.qty, 0), 0);
  const prevExp = state.expenses.filter((e) => inRange(e.date, prevFrom, prevTo)).reduce((s, e) => s + e.amount, 0);
  const prevReceived = state.payments.filter((p) => inRange(p.createdAt, prevFrom, prevTo))
    .reduce((s, p) => s + (p.kind === "refund" ? -p.amount : p.amount), 0);

  return {
    from, to, revenue, received, refunds, cogs, grossProfit, expenses, netProfit,
    purchasesTotal, purchasesQty, salesCount: sales.length, paymentsCount: pays.length,
    debtNow: debtors.reduce((s, d) => s + d.debt, 0),
    debtAtEnd: state.customers.reduce((s, c) => s + customerDebt(state, c.id, to + "T23:59:59"), 0),
    debtors, debtorsCount: debtors.length, byDay: days,
    prevRevenue, prevReceived, prevNet: prevRevenue - prevCogs - prevExp,
    hasData: sales.length > 0 || pays.length > 0 || expenses > 0 || purchases.length > 0,
  };
}

export function topProducts(state: DBState, limit = 5) {
  const map = new Map<string, { name: string; sku: string; qty: number; revenue: number }>();
  state.orders.filter((o) => isSaleStatus(o.status)).forEach((o) =>
    o.items.forEach((i) => {
      const cur = map.get(i.sku) ?? { name: i.name, sku: i.sku, qty: 0, revenue: 0 };
      cur.qty += i.qty; cur.revenue += i.qty * i.unitPrice; map.set(i.sku, cur);
    }));
  return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

export function salesByDay(state: DBState, days = 7) {
  const out: { date: string; revenue: number }[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    const day = d.toISOString().slice(0, 10);
    out.push({ date: day.slice(5), revenue: state.orders
      .filter((o) => isSaleStatus(o.status) && (o.confirmedAt ?? o.createdAt).slice(0, 10) === day)
      .reduce((s, o) => s + o.total, 0) });
  }
  return out;
}

export type { Order, Payment };
