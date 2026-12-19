"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import toast from "react-hot-toast";

const STORAGE_KEY = "pixelmart.compare.v1";
const MAX_COMPARE = 3;

interface CompareContextValue {
  ids: string[];
  open: boolean;
  setOpen: (open: boolean) => void;
  isCompared: (productId: string) => boolean;
  toggleCompare: (productId: string) => "added" | "removed" | "full";
  removeCompare: (productId: string) => void;
  clearCompare: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

function readIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string").slice(0, MAX_COMPARE);
  } catch {
    return [];
  }
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const idsRef = useRef<string[]>([]);

  useEffect(() => {
    const initial = readIds();
    idsRef.current = initial;
    setIds(initial);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
  }, [ids, ready]);

  const toggleCompare = useCallback<CompareContextValue["toggleCompare"]>((productId) => {
    const current = idsRef.current;
    if (current.includes(productId)) {
      idsRef.current = current.filter((id) => id !== productId);
      setIds(idsRef.current);
      toast("Removed from compare.");
      return "removed";
    }
    if (current.length >= MAX_COMPARE) {
      toast.error("You can compare up to 3 assets at a time.");
      return "full";
    }
    idsRef.current = [...current, productId];
    setIds(idsRef.current);
    toast.success(`Added to compare (${idsRef.current.length}/${MAX_COMPARE}).`);
    return "added";
  }, []);

  const removeCompare = useCallback((productId: string) => {
    idsRef.current = idsRef.current.filter((id) => id !== productId);
    setIds(idsRef.current);
  }, []);

  const clearCompare = useCallback(() => {
    idsRef.current = [];
    setIds([]);
    setOpen(false);
  }, []);

  const value = useMemo<CompareContextValue>(
    () => ({
      ids,
      open,
      setOpen,
      isCompared: (productId: string) => ids.includes(productId),
      toggleCompare,
      removeCompare,
      clearCompare,
    }),
    [ids, open, toggleCompare, removeCompare, clearCompare]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used inside <CompareProvider>");
  return ctx;
}
