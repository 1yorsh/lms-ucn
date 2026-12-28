/**
 * Definición declarativa de los módulos del curso. Se carga con
 * prisma/modulos/cargar.ts (seed local y `npm run prod:modulos`).
 */
import type { Criterio } from "../../src/lib/archivos";
import type { Pregunta } from "../../src/lib/quiz";

export type TipoItem = "Video" | "Lectura" | "ActividadHTML";

export interface ItemDef {
  title: string;
  tipo: TipoItem;
  duracion: number;
  /** URL del video (.mp4 en /public o YouTube/Vimeo). */
  video?: string;
  html?: string;
  quiz?: Pregunta[];
  /** ActividadHTML: simulador interactivo en /public/actividades (se guarda en url_video). */
  actividad?: string;
  /**
   * Píldora agregada en la ampliación semanal (dic. 2026). `npm run prod:contenido` sólo crea
   * en bases existentes las píldoras marcadas así; las demás sólo se renumeran.
   */
  nueva?: boolean;
  /** Trabajo aplicado: la píldora pide subir un archivo, con esta rúbrica y fecha límite (ISO, UTC). */
  entrega?: { rubrica: Criterio[]; fechaLimite: string };
}

export interface LeccionDef {
  subgrupo: string;
  title: string;
  objetivo: string;
  items: ItemDef[];
}

export interface ModuloDef {
  codigo: string;
  title: string;
  descripcion: string;
  orden: number;
  /** Lecciones previas completas que se exigen para abrir el desafío final (última lección). */
  leccionesReqDesafio: number;
  /**
   * "completo": el módulo se crea (o se reemplaza si nadie tiene progreso en él).
   * "agregar": el módulo ya existe; sólo se agregan las lecciones que falten (por título).
   */
  modo: "completo" | "agregar";
  lecciones: LeccionDef[];
  /**
   * Sólo para módulos "agregar": píldoras que se suman al final de lecciones que ya existen
   * en la base (se identifican por el título de la lección). El número se calcula al cargar.
   */
  ampliaciones?: { leccion: string; items: ItemDef[] }[];
  /** Ajustes puntuales a píldoras existentes, identificadas por su prefijo ("1.1"). */
  parches?: { prefijo: string; video?: string; title?: string }[];
}

/** Atajo para escribir preguntas de opción múltiple (3 alternativas). */
export const p = (num: number, preg: string, opA: string, opB: string, opC: string, ok: "A" | "B" | "C", fb: string): Pregunta => ({
  num, preg, opA, opB, opC, ok, fb,
});

export const VIDEOS = {
  recursoCapital: "/videos/capi/01-recurso-o-capital.mp4",
  organizacion: "/videos/capi/02-cuando-existe-una-organizacion.mp4",
  rolGestor: "/videos/capi/03-rol-del-gestor-4-roles.mp4",
  eras: "/videos/capi/04-eras-de-la-organizacion.mp4",
  propuestaValor: "/videos/capi/05-propuesta-de-valor.mp4",
  quintaDisciplina: "/videos/capi/06-quinta-disciplina.mp4",
  procesosConducta: "/videos/capi/07-procesos-y-conducta.mp4",
  porras: "/videos/capi/08-modelo-jerry-porras.mp4",
  // Módulo 3
  m3motivacion: "/videos/mod-03/capsula-1-1.mp4",
  m3climaCultura: "/videos/mod-03/capsula-2-1.mp4",
  m3lewin: "/videos/mod-03/capsula-3-1.mp4",
  m3planCambio: "/videos/mod-03/capsula-4-1.mp4",
  // Módulo 4
  m4funciones: "/videos/mod-04/capsula-1-1.mp4",
  m4integracion: "/videos/mod-04/capsula-2-1.mp4",
  m4retencion: "/videos/mod-04/capsula-2-2.mp4",
  m4descriptor: "/videos/mod-04/capsula-4-1.mp4",
} as const;
