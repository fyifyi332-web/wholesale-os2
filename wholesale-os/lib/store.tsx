"use client";
import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import type { DBState } from "./types";
import { seedState } from "./seed";
import * as logic from "./store-logic";
import { toast } from "sonner";

const KEY = "wholesale-os-demo-v1";
const AUTH_KEY = "wholesale-os-auth";

interface StoreCtx {
  state: DBState; ready: boolean; authed: boolean;
  login: (email: string, pass: string) => boolean; logout: () => void;
  apply: (fn: (s: DBState) => DBState, okMsg?: string) => void;
  run: <T>(fn: (s: DBState) => logic.Result<T>, okMsg?: string) => T | undefined;
  resetDemo: () => void;
}
const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DBState>(() => seedState());
  const stateRef = useRef(state);
  stateRef.current = state;
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw));
      setAuthed(localStorage.getItem(AUTH_KEY) === "1");
    } catch { /* seed stays */ }
    setReady(true);
  }, []);

  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { toast.error("Не удалось сохранить данные в браузере: проверьте свободное место."); } }, [state, ready]);

  const apply = useCallback((fn: (s: DBState) => DBState, okMsg?: string) => {
    const next = fn(stateRef.current); stateRef.current = next; setState(next); if (okMsg) toast.success(okMsg);
  }, []);
  const run = useCallback(<T,>(fn: (s: DBState) => logic.Result<T>, okMsg?: string): T | undefined => {
    const r = fn(stateRef.current);
    if (!r.ok || !r.data) { toast.error(r.error ?? "Ошибка"); return undefined; }
    const data = r.data as unknown as {state?: DBState};
    const next = data.state ?? r.data as unknown as DBState;
    stateRef.current = next; setState(next);
    if (okMsg) toast.success(okMsg);
    return r.data;
  }, []);

  const login = useCallback((email: string, pass: string) => {
    // Demo credentials (not a real auth system — see README)
    if (email.trim().toLowerCase() === "admin@wholesale-os.ru" && pass === "demo2026") {
      localStorage.setItem(AUTH_KEY, "1"); setAuthed(true); return true;
    }
    return false;
  }, []);
  const logout = useCallback(() => { localStorage.removeItem(AUTH_KEY); setAuthed(false); }, []);
  const resetDemo = useCallback(() => { const s = seedState(); setState(s); localStorage.setItem(KEY, JSON.stringify(s)); toast.success("Демо-данные сброшены"); }, []);

  return <Ctx.Provider value={{ state, ready, authed, login, logout, apply, run, resetDemo }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore outside provider");
  return ctx;
}
