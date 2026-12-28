/**
 * Introducción del curso: tipos y utilidades compartidas (servidor y navegador).
 * La portada vive en /curso/introduccion?c=<slug> y la edita el docente desde el panel.
 */
import { z } from "zod";
import { resolverVideo } from "./video";

export interface CapituloIntro {
  seg: number;
  titulo: string;
}

export const capituloSchema = z.object({
  seg: z.number().int().min(0).max(6 * 3600),
  titulo: z.string().trim().min(1, "Cada capítulo necesita un título").max(120),
});

/** Lee los capítulos guardados en JSON y los devuelve ordenados por tiempo. */
export function parseCapitulos(json: unknown): CapituloIntro[] {
  const r = z.array(capituloSchema).safeParse(json);
  return r.success ? [...r.data].sort((a, b) => a.seg - b.seg) : [];
}

/** 75 → "1:15"; 3725 → "1:02:05" */
export function formatTiempo(seg: number) {
  const s = Math.max(0, Math.floor(seg));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

/** "1:15" → 75; "1:02:05" → 3725; "90" → 90. null si no se entiende. */
export function parseTiempo(texto: string): number | null {
  const t = texto.trim();
  if (!/^\d{1,3}(:\d{1,2}){0,2}$/.test(t)) return null;
  const partes = t.split(":").map(Number);
  if (partes.slice(1).some((p) => p > 59)) return null;
  return partes.reduce((acc, p) => acc * 60 + p, 0);
}

/** "2 min", "1 h 20 min" */
export function formatDuracion(min: number) {
  if (min < 60) return `${Math.max(1, Math.round(min))} min`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Miniatura automática cuando el docente no sube una portada (sólo YouTube la ofrece sin API). */
export function portadaAutomatica(url: string | null | undefined): string | null {
  const f = resolverVideo(url);
  if (f.tipo !== "youtube") return null;
  const id = f.embedUrl.match(/\/embed\/([\w-]+)/)?.[1];
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

/** URL para reproducir desde un segundo dado (YouTube y Vimeo se recargan con el tiempo de inicio). */
export function urlConInicio(embedUrl: string, seg: number, autoplay = true) {
  const u = new URL(embedUrl);
  if (u.hostname.includes("vimeo")) {
    if (autoplay) u.searchParams.set("autoplay", "1");
    u.hash = seg ? `t=${seg}s` : "";
    return u.toString();
  }
  if (autoplay) u.searchParams.set("autoplay", "1");
  if (seg) u.searchParams.set("start", String(seg));
  else u.searchParams.delete("start");
  return u.toString();
}

// ---------- Datos que recibe la portada ----------
export interface ModuloRuta {
  id: number;
  codigo: string;
  title: string;
  descripcion: string | null;
  orden: number;
  lecciones: number;
  items: number;
  minutos: number;
  videos: number;
  actividades: number;
  /** Trabajos aplicados (píldoras que piden entrega). */
  trabajos: number;
  completados: number;
  tieneDesafio: boolean;
}

export interface IntroCursoVista {
  curso: {
    id: number;
    slug: string;
    titulo: string;
    descripcion: string;
    semestre: number;
    tipo: string;
    tema: string;
    habilidades: string[];
    estado: "Borrador" | "Proximamente" | "Abierto";
  };
  intro: {
    titulo: string | null;
    videoUrl: string | null;
    portadaUrl: string | null;
    duracionSeg: number | null;
    mensajeHtml: string;
    aprendizajes: string[];
    capitulos: CapituloIntro[];
    obligatoria: boolean;
  };
  docentes: { nombre: string; correo: string; avatarUrl: string | null }[];
  ruta: ModuloRuta[];
  totales: { modulos: number; lecciones: number; minutos: number; items: number; completados: number; estudiantes: number };
  /** Primer módulo con contenido pendiente: a donde lleva "Continuar". */
  continuarModuloId: number | null;
  vista: { avanceVideo: number; videoCompleto: boolean; primeraVez: boolean };
}

/** ¿Tiene la introducción algo que mostrar? (si no, la portada igual existe pero no se impone). */
export const introConContenido = (c: { introVideoUrl: string | null; introMensajeHtml: string | null; introAprendizajes: string[] }) =>
  !!(c.introVideoUrl?.trim() || c.introMensajeHtml?.trim() || c.introAprendizajes.length);

export const hrefIntro = (slug: string) => `/curso/introduccion?c=${encodeURIComponent(slug)}`;
