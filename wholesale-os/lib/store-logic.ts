import type { DBState, CustomerType, LeadStatus, OrderStatus, PaymentMethod } from "./types";
import { uid, isSaleStatus, stockOf } from "./types";
import { customerDebt } from "./finance";

export interface Result<T = void> { ok: boolean; error?: string; data?: T }

const now = () => new Date().toISOString();
const clone = (s: DBState): DBState => JSON.parse(JSON.stringify(s));

export function findOrCreateCustomer(state: DBState, name: string, phone: string, type: CustomerType, city: string): { state: DBState; customerId: string } {
  const s = clone(state);
  const norm = phone.replace(/\D/g, "");
  const found = s.customers.find((c) => c.phone.replace(/\D/g, "") === norm);
  if (found) return { state: s, customerId: found.id };
  const id = uid();
  s.customers.push({ id, name, phone, type, city, notes: "", createdAt: now() });
  s.logs.push({ id: uid(), text: `Создан покупатель: ${name} (${phone})`, createdAt: now() });
  return { state: s, customerId: id };
}

export function createLead(state: DBState, input: {
  name: string; phone: string; type: CustomerType; productId: string; qty: number; size: string;
  delivery: boolean; city: string; message: string;
}): Result<{ state: DBState; leadId: string }> {
  if (!input.name.trim()) return { ok: false, error: "Укажите имя" };
  if (input.phone.replace(/\D/g, "").length < 10) return { ok: false, error: "Некорректный номер телефона" };
  if (!Number.isSafeInteger(input.qty) || input.qty < 1) return { ok: false, error: "Количество должно быть не меньше 1" };
  const product = state.products.find((p) => p.id === input.productId);
  if (!product) return { ok: false, error: "Товар не найден" };
  if (!product.sizes.includes(input.size)) return { ok: false, error: "Выберите доступный размер" };
  if (!input.city.trim() && input.delivery) return {ok:false,error:"Укажите город доставки"};
  const unitPrice = input.type === "wholesale" ? product.wholesalePrice : product.retailPrice;
  if (!Number.isSafeInteger(unitPrice * input.qty)) return {ok:false,error:"Слишком большая сумма"};
  const { state: s, customerId } = findOrCreateCustomer(state, input.name, input.phone, input.type, input.city);
  s.seq.lead += 1;
  const id = uid();
  s.leads.unshift({
    id, number: `З-${s.seq.lead}`, customerId, productId: product.id, sku: product.sku,
    productName: product.name, qty: input.qty, size: input.size, unitPrice,
    total: unitPrice * input.qty, city: input.city, delivery: input.delivery,
    message: input.message, status: "new", createdAt: now(),
  });
  s.logs.push({ id: uid(), text: `Новая заявка З-${s.seq.lead} — ${product.sku} × ${input.qty}`, createdAt: now() });
  return { ok: true, data: { state: s, leadId: id } };
}

export function setLeadStatus(state: DBState, leadId: string, status: LeadStatus): DBState {
  const s = clone(state);
  const lead = s.leads.find((l) => l.id === leadId);
  if (lead) { lead.status = status; s.logs.push({ id: uid(), text: `Заявка ${lead.number}: статус → ${status}`, createdAt: now() }); }
  return s;
}

export function createOrderFromLead(state: DBState, leadId: string): Result<{ state: DBState; orderId: string }> {
  const lead = state.leads.find((l) => l.id === leadId);
  if (!lead) return { ok: false, error: "Заявка не найдена" };
  if (state.orders.some((o) => o.leadId === leadId && o.status !== "cancelled")) return { ok: false, error: "Заказ из этой заявки уже создан" };
  const product = state.products.find((p) => p.id === lead.productId);
  if (!product) return { ok: false, error: "Товар не найден" };
  const s = clone(state);
  s.seq.order += 1;
  const id = uid();
  s.orders.unshift({
    id, number: `П-${s.seq.order}`, customerId: lead.customerId, leadId,
    items: [{ productId: product.id, sku: product.sku, name: product.name, size: lead.size, qty: lead.qty, unitPrice: lead.unitPrice, costPrice: product.costPrice }],
    total: lead.total, status: "new", city: lead.city, createdAt: now(),
  });
  const updatedLead = s.leads.find((l) => l.id === leadId); if (updatedLead) updatedLead.status = "confirmed";
  s.logs.push({ id: uid(), text: `Создан заказ П-${s.seq.order} из заявки ${lead.number}`, createdAt: now() });
  return { ok: true, data: { state: s, orderId: id } };
}

/** Confirm order: atomically deduct stock. Fails if insufficient stock or already confirmed (no double deduction). */
export function confirmOrder(state: DBState, orderId: string): Result<DBState> {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return { ok: false, error: "Заказ не найден" };
  if (isSaleStatus(order.status)) return { ok: false, error: "Заказ уже подтверждён — повторное списание запрещено" };
  if (order.status === "cancelled") return { ok: false, error: "Нельзя подтвердить отменённый заказ" };
  const totals = new Map<string, number>();
  for (const item of order.items) {
    if (!Number.isSafeInteger(item.qty) || item.qty <= 0) return {ok:false, error:"Некорректное количество"};
    const key = `${item.productId}::${item.size}`;
    totals.set(key, (totals.get(key) ?? 0) + item.qty);
  }
  for (const item of order.items) {
    const p = state.products.find((x) => x.id === item.productId);
    if (!p) return { ok: false, error: `Товар ${item.sku} не найден` };
    const avail = p.stockBySize[item.size] ?? 0;
    const needed = totals.get(`${item.productId}::${item.size}`) ?? item.qty;
    if (avail < needed) return { ok: false, error: `Недостаточно товара ${item.sku} размера ${item.size}: доступно ${avail}, нужно ${needed}` };
  }
  const s = clone(state);
  const o = s.orders.find((x) => x.id === orderId)!;
  o.status = "confirmed"; o.confirmedAt = now();
  for (const item of o.items) {
    const p = s.products.find((x) => x.id === item.productId)!;
    item.costPrice = p.costPrice;
    p.stockBySize[item.size] -= item.qty;
    s.movements.unshift({ id: uid(), productId: p.id, sku: p.sku, size: item.size, qty: -item.qty, type: "sale", ref: `Заказ ${o.number}`, createdAt: now(), comment: "" });
  }
  if (o.leadId) { const l = s.leads.find((x) => x.id === o.leadId); if (l) l.status = "completed"; }
  s.logs.push({ id: uid(), text: `Заказ ${o.number} подтверждён, товар списан со склада`, createdAt: now() });
  return { ok: true, data: s };
}

export function setOrderStatus(state: DBState, orderId: string, status: OrderStatus): Result<DBState> {
  if (status === "confirmed" || status === "completed") return confirmOrder(state, orderId);
  const s = clone(state);
  const o = s.orders.find((x) => x.id === orderId);
  if (!o) return { ok: false, error: "Заказ не найден" };
  if (isSaleStatus(o.status) && status === "cancelled") return { ok: false, error: "Подтверждённый заказ нельзя отменить без возврата товара (используйте возврат на складе)" };
  o.status = status;
  return { ok: true, data: s };
}

export function addPayment(state: DBState, input: { customerId: string; orderId?: string; amount: number; method: PaymentMethod; comment: string; kind?: "payment" | "refund" }): Result<DBState> {
  if (!Number.isSafeInteger(input.amount) || input.amount <= 0) return { ok: false, error: "Сумма должна быть положительной" };
  const customer = state.customers.find(c => c.id === input.customerId);
  if (!customer) return {ok:false, error:"Покупатель не найден"};
  if (input.orderId) {
    const order = state.orders.find(o => o.id === input.orderId && o.customerId === input.customerId && isSaleStatus(o.status));
    if (!order) return {ok:false,error:"Подтверждённый заказ покупателя не найден"};
    const paid = state.payments.filter(p => p.orderId === order.id).reduce((a,p)=>a+(p.kind === "refund" ? -p.amount : p.amount),0);
    if (input.kind !== "refund" && input.amount > order.total - paid) return {ok:false,error:"Сумма превышает долг по заказу"};
  }
  const kind = input.kind ?? "payment";
  if (kind === "refund") return {ok:false,error:"Операция возврата в демо-версии не реализована"};
  if (kind === "payment") {
    const debt = customerDebt(state, input.customerId);
    if (input.amount > debt + 0.01) return { ok: false, error: `Переплата: текущий долг покупателя ${debt.toLocaleString("ru-RU")} ₽. Укажите сумму не больше долга или оформите возврат отдельно.` };
  }
  const s = clone(state);
  s.payments.unshift({ id: uid(), customerId: input.customerId, orderId: input.orderId || undefined, amount: input.amount, method: input.method, comment: input.comment, createdAt: now(), kind });
  const c = s.customers.find((x) => x.id === input.customerId);
  s.logs.push({ id: uid(), text: `Оплата ${input.amount.toLocaleString("ru-RU")} ₽ — ${c?.name ?? ""}`, createdAt: now() });
  return { ok: true, data: s };
}

export function addExpense(state: DBState, input: { title: string; category: string; amount: number; date: string; method: PaymentMethod; comment: string; createdBy: string }): Result<DBState> {
  if (!input.title.trim() || !Number.isSafeInteger(input.amount) || input.amount <= 0) return { ok: false, error: "Укажите название и положительную сумму" };
  const s = clone(state);
  s.expenses.unshift({ id: uid(), ...input });
  s.logs.push({id:uid(), text:`Добавлен расход ${input.title}: ${input.amount} ₽`, createdAt:now()});
  return { ok: true, data: s };
}

export function addPurchase(state: DBState, input: { supplier: string; productId: string; size: string; qty: number; unitCost: number; date: string }): Result<DBState> {
  const p = state.products.find((x) => x.id === input.productId);
  if (!p) return { ok: false, error: "Товар не найден" };
  if (!Number.isSafeInteger(input.qty) || !Number.isSafeInteger(input.unitCost) || input.qty <= 0 || input.unitCost <= 0) return { ok: false, error: "Количество и цена должны быть положительными" };
  const s = clone(state);
  const prod = s.products.find((x) => x.id === input.productId)!;
  prod.stockBySize[input.size] = (prod.stockBySize[input.size] ?? 0) + input.qty;
  s.purchases.unshift({ id: uid(), supplier: input.supplier, productId: prod.id, sku: prod.sku, productName: prod.name, size: input.size, qty: input.qty, unitCost: input.unitCost, total: input.qty * input.unitCost, date: input.date });
  s.movements.unshift({ id: uid(), productId: prod.id, sku: prod.sku, size: input.size, qty: input.qty, type: "purchase", ref: "Закупка", createdAt: now(), comment: input.supplier });
  return { ok: true, data: s };
}

export function adjustStock(state: DBState, productId: string, size: string, delta: number, type: "in" | "out" | "adjust" | "return", comment: string): Result<DBState> {
  const s = clone(state);
  const p = s.products.find((x) => x.id === productId);
  if (!p) return { ok: false, error: "Товар не найден" };
  const next = (p.stockBySize[size] ?? 0) + delta;
  if (next < 0) return { ok: false, error: "Остаток не может быть отрицательным" };
  p.stockBySize[size] = next;
  s.movements.unshift({ id: uid(), productId: p.id, sku: p.sku, size, qty: delta, type, ref: "Ручная операция", createdAt: now(), comment });
  return { ok: true, data: s };
}

export function upsertProduct(state: DBState, input: Omit<import("./types").Product, "id" | "createdAt"> & { id?: string }): Result<DBState> {
  const s = clone(state);
  if (![input.wholesalePrice,input.retailPrice,input.costPrice,input.discount].every(Number.isSafeInteger) || input.wholesalePrice <= 0 || input.retailPrice <= 0 || input.costPrice <= 0 || input.discount < 0 || input.discount > 100 || !input.name.trim() || !input.sku.trim()) return {ok:false,error:"Проверьте название, артикул, целые цены и скидку от 0 до 100"};
  const dup = s.products.find((p) => p.sku.toLowerCase() === input.sku.toLowerCase() && p.id !== input.id);
  if (dup) return { ok: false, error: `Артикул ${input.sku} уже используется товаром «${dup.name}»` };
  if (input.id) {
    const i = s.products.findIndex((p) => p.id === input.id);
    if (i >= 0) s.products[i] = { ...s.products[i], ...input, id: input.id, createdAt: s.products[i].createdAt };
  } else {
    s.products.unshift({ ...input, id: uid(), createdAt: now() });
  }
  return { ok: true, data: s };
}

export function deleteProduct(state: DBState, productId: string): Result<DBState> {
  const s = clone(state);
  s.products = s.products.filter((p) => p.id !== productId);
  return { ok: true, data: s };
}

export function updateCustomer(state: DBState, id: string, patch: Partial<import("./types").Customer>): DBState {
  const s = clone(state);
  const c = s.customers.find((x) => x.id === id);
  if (c) Object.assign(c, patch);
  return s;
}

export function addNote(state: DBState, customerId: string, text: string, author: string): DBState {
  const s = clone(state);
  s.notes.unshift({ id: uid(), customerId, text, createdAt: now(), author });
  return s;
}

export { stockOf };
