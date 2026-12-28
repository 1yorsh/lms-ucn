import type { TabDocente } from "@/components/docente/docente-header";

/** Grupos de Desarrollo docente, en el orden en que se muestran. */
export const GRUPOS = [
  { id: "inicio", titulo: "Primeros pasos", ayuda: "" },
  { id: "crear", titulo: "Crea tu curso", ayuda: "Del módulo vacío al curso listo para publicar." },
  { id: "acompanar", titulo: "Acompaña a tus estudiantes", ayuda: "Inscríbelos y sigue su avance cada semana." },
] as const;
export type GrupoTutorial = (typeof GRUPOS)[number]["id"];

/** Pestañas del Panel Docente donde se practica lo que enseña cada video. */
export const TABS_TUTORIAL = {
  seguimiento: { nombre: "Seguimiento Alumnos", accion: "Abrir Seguimiento" },
  entregas: { nombre: "Entregas", accion: "Abrir Entregas" },
  preguntas: { nombre: "Preguntas", accion: "Abrir Preguntas" },
  introduccion: { nombre: "Introducción", accion: "Abrir Introducción" },
  calendario: { nombre: "Calendario", accion: "Abrir Calendario" },
  constructor: { nombre: "Constructor de Módulos", accion: "Abrir el Constructor" },
  estudiantes: { nombre: "Estudiantes", accion: "Abrir Estudiantes" },
} as const satisfies Record<TabDocente, { nombre: string; accion: string }>;

export const IDS_GRUPO = GRUPOS.map((g) => g.id) as [GrupoTutorial, ...GrupoTutorial[]];
export const IDS_TAB = Object.keys(TABS_TUTORIAL) as [TabDocente, ...TabDocente[]];

export interface Tutorial {
  id: number;
  slug: string;
  titulo: string;
  resumen: string;
  grupo: GrupoTutorial;
  tab: TabDocente;
  videoUrl: string;
  portadaUrl: string | null;
  duracionSeg: number;
  pasos: string[];
  /** Aviso bajo el video, p. ej. cuando el panel cambió después de grabarlo. */
  nota: string | null;
  visible: boolean;
}

export const accionTutorial = (t: Tutorial) => (t.grupo === "inicio" ? "Abrir mi panel" : TABS_TUTORIAL[t.tab].accion);
export const hrefTutorial = (slug: string) => `/docente/desarrollo/${slug}`;
