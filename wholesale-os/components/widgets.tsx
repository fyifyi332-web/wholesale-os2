"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Menu, X, MessageCircle, Send } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, Modal, Input, Select, Label, Badge } from "./ui";
import { CATEGORIES, DELIVERY_CITIES, fmt, stockOf } from "@/lib/types";
import type { Product, CustomerType } from "@/lib/types";
import { answerFromData } from "@/services/ai";
import { toast } from "sonner";
import { createLead } from "@/lib/store-logic";

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur no-print">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="rounded-lg bg-brand p-1.5 text-white"><ShoppingBag size={18} /></span>
          WHOLESALE&nbsp;OS
        </Link>
        <nav className="hidden items-center gap-5 text-sm md:flex">
          <Link className="hover:text-brand" href="/">Главная</Link>
          <Link className="hover:text-brand" href="/catalog">Каталог</Link>
          {CATEGORIES.slice(0, 3).map((c) => <Link key={c} className="hover:text-brand" href={`/catalog?cat=${encodeURIComponent(c)}`}>{c}</Link>)}
          <Link className="hover:text-brand" href="/admin">Админ-панель</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Badge tone="amber">DEMO MODE</Badge>
          <a href="tel:+79285550000" className="hidden text-sm font-medium sm:block">+7 928 555-00-00</a>
          <button className="rounded-lg p-2 hover:bg-paper md:hidden" onClick={() => setOpen(!open)} aria-label="Меню">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3 text-sm">
            <Link href="/">Главная</Link><Link href="/catalog">Каталог</Link>
            {CATEGORIES.map((c) => <Link key={c} href={`/catalog?cat=${encodeURIComponent(c)}`}>{c}</Link>)}
            <Link href="/admin">Админ-панель</Link>
          </div>
        </nav>
      )}
    </header>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const stock = stockOf(p);
  return (
    <Link href={`/product/${p.id}`} className="group overflow-hidden rounded-xl border border-line bg-white shadow-card transition hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-paper">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.image} alt={p.name} className="h-full w-full object-cover transition group-hover:scale-[1.03]" loading="lazy" />
        {p.discount > 0 && <span className="absolute left-2 top-2 rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-white">−{p.discount}%</span>}
        {stock === 0 && <span className="absolute right-2 top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">Нет в наличии</span>}
      </div>
      <div className="p-3">
        <p className="text-xs text-muted">{p.sku} · {p.category}</p>
        <p className="mt-0.5 line-clamp-1 font-medium">{p.name}</p>
        <p className="mt-1 text-xs text-muted">Размеры: {p.sizes.join(", ")}</p>
        <div className="mt-2 flex items-baseline justify-between">
          <div><span className="font-semibold text-brand">{fmt(p.wholesalePrice)}</span> <span className="text-xs text-muted">опт</span></div>
          <div className="text-sm">{fmt(p.retailPrice)} <span className="text-xs text-muted">розн</span></div>
        </div>
        <p className="mt-1 text-xs">{stock > 0 ? <span className="text-brand">В наличии: {stock} шт.</span> : <span className="text-red-600">Ожидается поставка</span>}</p>
      </div>
    </Link>
  );
}

export function LeadModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const { run } = useStore();
  const router = useRouter();
  const [type, setType] = useState<CustomerType>("wholesale");
  const [name, setName] = useState(""); const [phone, setPhone] = useState("");
  const [qty, setQty] = useState(1); const [size, setSize] = useState(product.sizes[0] ?? "");
  const [delivery, setDelivery] = useState(true); const [city, setCity] = useState("Хасавюрт");
  const [message, setMessage] = useState(""); const [done, setDone] = useState(false);
  const unit = type === "wholesale" ? product.wholesalePrice : product.retailPrice;
  const submit = () => {
    const r = run((s) => createLead(s, { name, phone, type, productId: product.id, qty, size, delivery, city, message }), "Заявка отправлена");
    if (r) setDone(true);
  };
  if (done) return (
    <Modal open onClose={onClose} title="Заявка отправлена">
      <div className="py-4 text-center">
        <p className="text-lg font-semibold text-brand">Спасибо! Заявка принята.</p>
        <p className="mt-2 text-sm text-muted">Менеджер свяжется с вами в ближайшее время для подтверждения. Товар со склада пока не списывается.</p>
        <Button className="mt-5" onClick={() => { onClose(); router.push("/catalog"); }}>Вернуться в каталог</Button>
      </div>
    </Modal>
  );
  return (
    <Modal open onClose={onClose} title="Оставить заявку" wide>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-paper p-3 text-sm">
          <p className="font-medium">{product.name}</p>
          <p className="text-muted">Артикул: {product.sku}</p>
          <p className="mt-2">Цена: <b className="text-brand">{fmt(unit)}</b> ({type === "wholesale" ? "оптовая" : "розничная"})</p>
          <p className="text-lg font-semibold">Итого: {fmt(unit * qty)}</p>
        </div>
        <div className="space-y-3">
          <div><Label>Тип покупателя</Label>
            <Select value={type} onChange={(e) => setType(e.target.value as CustomerType)}>
              <option value="wholesale">Оптовый</option><option value="retail">Розничный</option>
            </Select></div>
          <div><Label>Имя</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Как к вам обращаться" /></div>
          <div><Label>Телефон</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+7 ___ ___-__-__" inputMode="tel" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Количество</Label><Input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} /></div>
            <div><Label>Размер</Label><Select value={size} onChange={(e) => setSize(e.target.value)}>{product.sizes.map((s) => <option key={s}>{s}</option>)}</Select></div>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={delivery} onChange={(e) => setDelivery(e.target.checked)} /> Нужна доставка</label>
          {delivery && <div><Label>Город доставки</Label><Select value={city} onChange={(e) => setCity(e.target.value)}>{DELIVERY_CITIES.map((c) => <option key={c}>{c}</option>)}</Select></div>}
          <div><Label>Сообщение</Label><Input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Необязательно" /></div>
          <Button className="w-full" onClick={submit}>Отправить заявку</Button>
        </div>
      </div>
    </Modal>
  );
}

export function AiChat() {
  const { state } = useStore();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<{ role: "user" | "ai"; text: string }[]>([{ role: "ai", text: "Здравствуйте! Спросите про артикул, цену, наличие или доставку — например: «Есть ли PU-102 в размере XL?»" }]);
  const [q, setQ] = useState("");
  const ask = () => {
    if (!q.trim()) return;
    const userQ = q; setQ("");
    setMsgs((m) => [...m, { role: "user", text: userQ }, { role: "ai", text: answerFromData(state, userQ) }]);
  };
  return (
    <>
      <button onClick={() => setOpen(!open)} className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-brand px-4 py-3 text-sm font-medium text-white shadow-lg hover:bg-[#1b382c]" aria-label="Ассистент">
        <MessageCircle size={18} /> Ассистент
      </button>
      {open && (
        <div className="no-print fixed bottom-20 right-5 z-50 flex h-[420px] w-[min(92vw,360px)] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-xl">
          <div className="border-b border-line bg-brand px-4 py-3 text-white">
            <p className="text-sm font-semibold">Ассистент магазина</p>
            <p className="text-xs opacity-80">Демо-режим: ответы по реальным данным каталога, без внешнего AI API</p>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-8 rounded-xl bg-brandlight p-2.5 text-sm" : "mr-8 rounded-xl bg-paper p-2.5 text-sm"}>{m.text}</div>
            ))}
          </div>
          <div className="flex gap-2 border-t border-line p-2">
            <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ask()} placeholder="Ваш вопрос…" />
            <Button onClick={ask} aria-label="Отправить"><Send size={16} /></Button>
          </div>
        </div>
      )}
    </>
  );
}

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { authed, ready } = useStore();
  const router = useRouter();
  React.useEffect(() => { if (ready && !authed) router.replace("/admin/login"); }, [ready, authed, router]);
  if (!ready) return <div className="p-8"><div className="skeleton h-40 rounded-xl" /></div>;
  if (!authed) return null;
  return <>{children}</>;
}

export function useConfirm() {
  const [state, setState] = useState<{ open: boolean; text: string; cb: (() => void) | null }>({ open: false, text: "", cb: null });
  const confirm = (text: string, cb: () => void) => setState({ open: true, text, cb });
  const el = (
    <Modal open={state.open} onClose={() => setState({ open: false, text: "", cb: null })} title="Подтверждение">
      <p className="text-sm">{state.text}</p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="outline" onClick={() => setState({ open: false, text: "", cb: null })}>Отмена</Button>
        <Button variant="danger" onClick={() => { state.cb?.(); setState({ open: false, text: "", cb: null }); }}>Подтвердить</Button>
      </div>
    </Modal>
  );
  return { confirm, el };
}

export function toastInfo(msg: string) { toast(msg); }
