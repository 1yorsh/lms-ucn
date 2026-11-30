import type { Pregunta } from "../../src/lib/quiz";

/** Placeholder hasta subir las cápsulas de Capi (video CC0 de MDN). */
export const VIDEO_PENDIENTE = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export type ItemDef =
  | { tipo: "Video"; title: string; duracion: number; urlVideo?: string; html?: string }
  | { tipo: "Lectura"; title: string; duracion: number; html: string }
  | { tipo: "ActividadHTML"; title: string; duracion: number; html?: string; quiz: Pregunta[] };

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
  leccionesReqDesafio: number;
  lecciones: LeccionDef[];
}

/** Ítem que se agrega al final de la lección de desafío de un módulo que ya existe (cascada). */
export interface ItemExtraDef {
  codigoModulo: string;
  item: ItemDef;
}
