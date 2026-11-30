"use client";

import { useEffect, useState } from "react";

/** Fecha actual sólo en el cliente (evita desajustes de hidratación por zona horaria). */
export function useHoy() {
  const [hoy, setHoy] = useState<Date | null>(null);
  useEffect(() => {
    setHoy(new Date());
    const t = setInterval(() => setHoy(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  return hoy;
}

export function useMediaQuery(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(query);
    setMatch(m.matches);
    const fn = (e: MediaQueryListEvent) => setMatch(e.matches);
    m.addEventListener("change", fn);
    return () => m.removeEventListener("change", fn);
  }, [query]);
  return match;
}
