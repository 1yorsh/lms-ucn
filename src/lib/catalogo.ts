/**
 * Portafolio de cursos del LMS, según la malla de Ingeniería Civil Industrial UCN (admisión 2024).
 * Sólo los cursos con `estado: "disponible"` tienen contenido en la plataforma; el resto se
 * muestra como "Próximamente" para que el estudiante vea la oferta completa.
 */
export type EstadoCurso = "disponible" | "proximamente";
export type TipoCurso = "Obligatorio" | "Electivo profesional";

export interface CursoCatalogo {
  slug: string;
  titulo: string;
  descripcion: string;
  semestre: number; // semestre de la malla (1 a 10)
  tipo: TipoCurso;
  estado: EstadoCurso;
  href?: string; // ruta del curso cuando está disponible
  habilidades: string[];
  tema: "gch" | "digital" | "coaching" | "sap";
}

export const CURSOS: CursoCatalogo[] = [
  {
    slug: "gestion-capital-humano",
    titulo: "Gestión de Capital Humano",
    descripcion:
      "Diagnóstico organizacional, motivación, clima, gestión del cambio y descriptores de cargo aplicados a una organización real.",
    semestre: 8,
    tipo: "Obligatorio",
    estado: "disponible",
    href: "/curso",
    habilidades: ["Diagnóstico organizacional", "Gestión del cambio", "Descriptor de cargo"],
    tema: "gch",
  },
  {
    slug: "organizacion-digital",
    titulo: "Organización Digital",
    descripcion: "Transformación digital de las organizaciones, procesos y modelos de negocio apoyados por tecnologías de información.",
    semestre: 8,
    tipo: "Obligatorio",
    estado: "proximamente",
    habilidades: ["Transformación digital", "Procesos", "Modelos de negocio"],
    tema: "digital",
  },
  {
    slug: "coaching-liderazgo",
    titulo: "Coaching y Liderazgo",
    descripcion: "Herramientas de coaching, liderazgo de equipos multidisciplinarios y comunicación efectiva para la dirección.",
    semestre: 9,
    tipo: "Electivo profesional",
    estado: "proximamente",
    habilidades: ["Liderazgo", "Coaching", "Trabajo en equipo"],
    tema: "coaching",
  },
  {
    slug: "sap",
    titulo: "Gestión Empresarial con SAP",
    descripcion: "Fundamentos del ERP SAP: integración de procesos de finanzas, logística, producción y personas en la empresa.",
    semestre: 9,
    tipo: "Electivo profesional",
    estado: "proximamente",
    habilidades: ["ERP", "Integración de procesos", "SAP"],
    tema: "sap",
  },
];

/** "8.º semestre · Cuarto año" */
export function etiquetaNivel(semestre: number) {
  const anios = ["Primer", "Segundo", "Tercer", "Cuarto", "Quinto"];
  return `${semestre}.º semestre · ${anios[Math.ceil(semestre / 2) - 1] ?? ""} año`;
}
