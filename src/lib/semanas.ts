/**
 * «Tu semana»: calendario del curso. Tipos y utilidades compartidas (servidor y navegador).
 * Las fechas viajan como texto "AAAA-MM-DD" para que la zona horaria nunca las corra un día.
 */
import { z } from "zod";

export const TIPOS_EVENTO = ["clase", "ayudantia", "simulacion", "bootcamp", "entrega", "feriado"] as const;
export type TipoEvento = (typeof TIPOS_EVENTO)[number];

export const EVENTO_LABEL: Record<TipoEvento, string> = {
  clase: "Clase",
  ayudantia: "Ayudantía",
  simulacion: "Simulación",
  bootcamp: "Bootcamp",
  entrega: "Entrega",
  feriado: "Feriado",
};

export const fechaSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Falta una fecha.")
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
  }, "Hay una fecha que no existe.");

export const eventoSchema = z.object({
  tipo: z.enum(TIPOS_EVENTO),
  fecha: fechaSchema,
  titulo: z.string().trim().min(1, "Cada actividad necesita un título.").max(200),
  detalle: z.string().trim().max(500).default(""),
});
export type EventoSemana = z.infer<typeof eventoSchema>;

/** Lee los eventos guardados en JSON, ordenados por fecha (los inválidos se ignoran). */
export function parseEventos(json: unknown): EventoSemana[] {
  if (!Array.isArray(json)) return [];
  return json
    .flatMap((e) => {
      const r = eventoSchema.safeParse(e);
      return r.success ? [r.data] : [];
    })
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** Fecha de hoy en Chile, como "AAAA-MM-DD". */
export const hoyEnChile = (ahora = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit" }).format(ahora);

export function sumarDias(fecha: string, dias: number) {
  const d = new Date(`${fecha}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const partes = (fecha: string) => {
  const d = new Date(`${fecha}T00:00:00Z`);
  return { dia: DIAS[d.getUTCDay()], n: d.getUTCDate(), mes: MESES[d.getUTCMonth()] };
};

/** "martes 9 de marzo" */
export function fechaLarga(fecha: string) {
  const { dia, n, mes } = partes(fecha);
  return `${dia} ${n} de ${mes}`;
}
/** "9 mar" */
export function fechaCorta(fecha: string) {
  const { n, mes } = partes(fecha);
  return `${n} ${mes.slice(0, 3)}`;
}
/** "8 al 13 de marzo", "29 de marzo al 3 de abril" */
export function rangoFechas(desde: string, hasta: string) {
  const a = partes(desde), b = partes(hasta);
  return a.mes === b.mes ? `${a.n} al ${b.n} de ${b.mes}` : `${a.n} de ${a.mes} al ${b.n} de ${b.mes}`;
}

/**
 * Semana que corresponde mostrar hoy. El trabajo parte el miércoles y termina el lunes siguiente,
 * así que el lunes todavía muestra la semana anterior: su plazo vence ese día.
 */
export function semanaVigente<T extends { inicio: string }>(semanas: T[], hoy: string): T | null {
  const orden = [...semanas].sort((a, b) => a.inicio.localeCompare(b.inicio));
  return orden.filter((s) => sumarDias(s.inicio, 1) <= hoy).at(-1) ?? orden[0] ?? null;
}

export const hrefSemana = (slug: string, numero?: number) => `/curso/semana?c=${encodeURIComponent(slug)}${numero ? `&s=${numero}` : ""}`;

// ---------- Lo que escribe cada estudiante ----------
export type TipoRegistro = "Duda" | "Autoanalisis";

export const REGISTROS: Record<TipoRegistro, { id: string; label: string; ayuda?: string }[]> = {
  Duda: [{ id: "duda", label: "¿Qué no te quedó claro esta semana?" }],
  Autoanalisis: [
    { id: "decidi", label: "¿Qué decidí y por qué?" },
    { id: "aporte", label: "¿Qué aporté al equipo?" },
    { id: "ia", label: "¿Qué tomé o descarté de la IA?" },
    { id: "mejora", label: "¿Qué voy a mejorar para el próximo desafío?", ayuda: "Un solo compromiso, concreto." },
  ],
};

/** Respuestas guardadas: sólo los campos conocidos, como texto. */
export function parseRegistro(tipo: TipoRegistro, json: unknown): Record<string, string> {
  const o = json && typeof json === "object" ? (json as Record<string, unknown>) : {};
  return Object.fromEntries(REGISTROS[tipo].map((c) => [c.id, typeof o[c.id] === "string" ? (o[c.id] as string) : ""]));
}

type SemanaBootcamp = { inicio: string; tareas: string[]; leccionIds: number[]; eventos: EventoSemana[] };

/**
 * Bootcamp sobre el que toca reflexionar en una semana: el de esa misma semana (cuando ya ocurrió)
 * o el último anterior, hasta la primera semana con trabajo por cuenta propia después de él.
 */
export function bootcampPorAnalizar<T extends SemanaBootcamp>(semanas: T[], semana: T, hoy: string): { semana: T; titulo: string } | null {
  for (let i = semanas.indexOf(semana); i >= 0; i--) {
    const s = semanas[i];
    const b = s.eventos.find((e) => e.tipo === "bootcamp");
    if (b) return b.fecha <= hoy ? { semana: s, titulo: b.titulo } : null;
    if (s !== semana && (s.leccionIds.length > 0 || s.tareas.length > 0)) return null;
  }
  return null;
}
