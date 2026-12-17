/**
 * Cursos iniciales del portafolio (los mismos que inserta la migración 20261217190100).
 * Todo el contenido de prisma/modulos/*.ts pertenece al curso GCH.
 */
import type { EstadoCurso, PrismaClient } from "@prisma/client";

export const SLUG_GCH = "gestion-capital-humano";

export const CURSOS_INICIALES: {
  slug: string;
  titulo: string;
  descripcion: string;
  semestre: number;
  tipo: string;
  tema: string;
  habilidades: string[];
  estado: EstadoCurso;
}[] = [
  {
    slug: SLUG_GCH,
    titulo: "Gestión de Capital Humano",
    descripcion: "Diagnóstico organizacional, motivación, clima, gestión del cambio y descriptores de cargo aplicados a una organización real.",
    semestre: 8,
    tipo: "Obligatorio",
    tema: "gch",
    habilidades: ["Diagnóstico organizacional", "Gestión del cambio", "Descriptor de cargo"],
    estado: "Abierto",
  },
  {
    slug: "organizacion-digital",
    titulo: "Organización Digital",
    descripcion: "Transformación digital de las organizaciones, procesos y modelos de negocio apoyados por tecnologías de información.",
    semestre: 8,
    tipo: "Obligatorio",
    tema: "digital",
    habilidades: ["Transformación digital", "Procesos", "Modelos de negocio"],
    estado: "Proximamente",
  },
  {
    slug: "coaching-liderazgo",
    titulo: "Coaching y Liderazgo",
    descripcion: "Herramientas de coaching, liderazgo de equipos multidisciplinarios y comunicación efectiva para la dirección.",
    semestre: 9,
    tipo: "Electivo profesional",
    tema: "coaching",
    habilidades: ["Liderazgo", "Coaching", "Trabajo en equipo"],
    estado: "Proximamente",
  },
  {
    slug: "sap",
    titulo: "Gestión Empresarial con SAP",
    descripcion: "Fundamentos del ERP SAP: integración de procesos de finanzas, logística, producción y personas en la empresa.",
    semestre: 9,
    tipo: "Electivo profesional",
    tema: "sap",
    habilidades: ["ERP", "Integración de procesos", "SAP"],
    estado: "Proximamente",
  },
];

/** Crea los cursos iniciales que falten (no modifica los existentes). */
export async function asegurarCursos(prisma: PrismaClient) {
  for (const c of CURSOS_INICIALES) await prisma.curso.upsert({ where: { slug: c.slug }, update: {}, create: c });
}

/** Id del curso GCH (lo crea si no existe). */
export async function cursoGCH(prisma: PrismaClient) {
  const def = CURSOS_INICIALES[0];
  return (await prisma.curso.upsert({ where: { slug: SLUG_GCH }, update: {}, create: def, select: { id: true } })).id;
}
