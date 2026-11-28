"use client";
import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { X, Search, Inbox } from "lucide-react";

export const cn = (...a: (string | false | undefined)[]) => twMerge(clsx(a));

export function Button({ className, variant = "primary", ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "outline" | "danger" }) {
  const styles = {
    primary: "bg-brand text-white hover:bg-[#1b382c] disabled:bg-brand/40",
    ghost: "text-ink hover:bg-brandlight",
    outline: "border border-line bg-white hover:bg-paper",
    danger: "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100",
  }[variant];
  return <button className={cn("inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 min-h-[40px]", styles, className)} {...p} />;
}
export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-xl border border-line bg-white shadow-card", className)} {...p} />;
}
export function Input({ className, ...p }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("w-full rounded-lg border border-line bg-white px-3 py-2 text-sm min-h-[40px]", className)} {...p} />;
}
export function Select({ className, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn("w-full rounded-lg border border-line bg-white px-3 py-2 text-sm min-h-[40px]", className)} {...p} />;
}
export function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1 block text-xs font-medium text-muted">{children}</label>;
}
export function Badge({ children, tone = "green" }: { children: React.ReactNode; tone?: "green" | "gray" | "amber" | "red" | "blue" }) {
  const map = { green: "bg-brandlight text-brand", gray: "bg-paper text-muted border border-line", amber: "bg-amber-50 text-amber-700 border border-amber-200", red: "bg-red-50 text-red-700 border border-red-200", blue: "bg-sky-50 text-sky-700 border border-sky-200" };
  return <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", map[tone])}>{children}</span>;
}
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4" onClick={onClose}>
      <div className={cn("w-full max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white p-5 sm:p-6", wide ? "max-w-3xl" : "max-w-lg")} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-paper" aria-label="Закрыть"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <Input className="pl-9" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? "Поиск…"} />
    </div>
  );
}
export function EmptyState({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 rounded-full bg-brandlight p-3 text-brand"><Inbox size={22} /></div>
      <p className="font-medium">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
export function StatCard({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: "red" | "amber" }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className={cn("mt-1 text-xl font-semibold tracking-tight", tone === "red" && "text-red-700", tone === "amber" && "text-amber-700")}>{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </Card>
  );
}
export function TableWrap({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm">{children}</table></div>;
}
export const th = "px-3 py-2 text-left text-xs font-medium text-muted border-b border-line whitespace-nowrap";
export const td = "px-3 py-2.5 border-b border-line align-middle";
