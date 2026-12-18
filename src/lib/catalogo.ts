/**
 * Tipos y etiquetas del portafolio de cursos. Los cursos viven en la tabla `cursos`
 * y los crea el administrador desde /admin (antes estaban fijos en este archivo).
 */
export type EstadoCurso = "Borrador" | "Proximamente" | "Abierto";
export type RelacionCurso = "admin" | "docente" | "estudiante" | "oferta";

export const TIPOS_CURSO = ["Obligatorio", "Electivo profesional"] as const;

/** Color e ícono de la ficha del curso. */
export const TEMAS_CURSO = {
  gch: "Personas (azul)",
  digital: "Digital (turquesa)",
  coaching: "Liderazgo (morado)",
  sap: "Empresa (verde)",
  general: "General (naranjo)",
} as const;
export type TemaCurso = keyof typeof TEMAS_CURSO;
export const esTema = (t: string): t is TemaCurso => t in TEMAS_CURSO;

export const ESTADO_CURSO_LABEL: Record<EstadoCurso, string> = {
  Borrador: "Borrador",
  Proximamente: "Próximamente",
  Abierto: "Abierto",
};

export interface CursoCatalogo {
  id: number;
  slug: string;
  titulo: string;
  descripcion: string;
  semestre: number; // semestre de la malla (1 a 10)
  tipo: string;
  estado: EstadoCurso;
  tema: string;
  habilidades: string[];
  docentes: string[];
  relacion: RelacionCurso;
  puedeEntrar: boolean;
  /** El curso tiene video de introducción (la ficha lo destaca). */
  introConVideo: boolean;
}

export const hrefCurso = (slug: string) => `/curso?c=${encodeURIComponent(slug)}`;
export const hrefPanelDocente = (slug: string) => `/docente?curso=${encodeURIComponent(slug)}`;

/** "8.º semestre · Cuarto año" */
export function etiquetaNivel(semestre: number) {
  const anios = ["Primer", "Segundo", "Tercer", "Cuarto", "Quinto"];
  return `${semestre}.º semestre · ${anios[Math.ceil(semestre / 2) - 1] ?? ""} año`;
}

/** "Gestión de Capital Humano" → "gestion-capital-humano" */
export function slugificar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
