import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export type Tipo = "Video" | "Lectura" | "ActividadHTML";

/** Etiqueta corta usada en el temario: "Vídeo • 4 min" */
export const TIPO_LABEL: Record<Tipo, string> = {
  Video: "Vídeo",
  Lectura: "Lectura",
  ActividadHTML: "Tarea de práctica",
};

/** Etiqueta larga usada en la cabecera del visor. */
export const TIPO_LABEL_LARGO: Record<Tipo, string> = {
  Video: "Cápsula de vídeo",
  Lectura: "Lectura",
  ActividadHTML: "Tarea de práctica",
};

/** "MOD-02" → "MÓD 2" */
export function etiquetaModulo(codigo: string, orden?: number) {
  const n = codigo.match(/(\d+)/)?.[1];
  return `MÓD ${n ? Number(n) : (orden ?? "")}`;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** DD/MM/YYYY HH:mm en hora local del navegador / servidor */
export function formatFechaHora(value: string | Date | null | undefined) {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatFecha(value: string | Date | null | undefined) {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function esMismoDia(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function iniciales(nombre: string) {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function pct(parte: number, total: number) {
  return total > 0 ? Math.round((parte / total) * 100) : 0;
}
