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
    descripcion: "Diagnóstico organizacional, motivación, clima, gestión del cambio y descriptores de cargo, con casos prácticos y bootcamps con empresas.",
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

/**
 * Introducción inicial de GCH (la misma que carga la migración 20261218183749_introduccion_curso).
 * El video (public/videos/introduccion-gch.mp4) lo carga la migración 20261218221500_video_introduccion_gch.
 */
export const INTRO_GCH = {
  introVideoUrl: "/videos/introduccion-gch.mp4",
  introPortadaUrl: "/videos/introduccion-gch.jpg",
  introDuracionSeg: 93,
  introCapitulos: [
    { seg: 0, titulo: "Bienvenida" },
    { seg: 12, titulo: "Lo que ya saben" },
    { seg: 21, titulo: "Lo fundamental: personas" },
    { seg: 31, titulo: "Tu rol como gestor" },
    { seg: 42, titulo: "Tu primer desafío" },
    { seg: 51, titulo: "Autonomía" },
    { seg: 66, titulo: "Retroalimentación y gran desafío" },
    { seg: 84, titulo: "Aprender a dirigir tu aprendizaje" },
  ],
  introTitulo: "Bienvenida a Gestión de Capital Humano",
  introAprendizajes: [
    "Explicar el rol de la Gestión de Capital Humano y su aporte a la estrategia de la organización.",
    "Reconocer las áreas funcionales y los subsistemas de administración de personas.",
    "Evaluar la motivación y el clima de una organización con herramientas de diagnóstico.",
    "Priorizar problemas con la matriz de Vester y el árbol de problemas.",
    "Diseñar un plan de gestión del cambio usando el campo de fuerzas de Lewin.",
    "Construir un descriptor de cargo basado en competencias.",
  ],
  introMensajeHtml: `<p>Te damos la bienvenida a <strong>Gestión de Capital Humano</strong>. Durante el semestre vas a mirar las organizaciones con ojos de ingeniero: diagnosticar cómo funciona, entender a las personas que la mueven y proponer un cambio que se pueda llevar a la práctica.</p>
<p>El curso avanza <strong>semana a semana</strong>. Cada lección combina una cápsula de video, lecturas breves, una actividad interactiva y un mini quiz. Al cierre de cada módulo te espera un <strong>desafío en cascada</strong> y un trabajo aplicado en equipo sobre un caso. En los bootcamps pondrás todo en práctica con empresas.</p>
<blockquote>Puedes usar inteligencia artificial como apoyo, siempre que expliques cómo la usaste y qué aportó a tu trabajo.</blockquote>
<p>Si algo no se entiende, pregunta pronto: estamos para acompañarte. ¡Que sea un gran semestre!</p>`,
};

/** Completa la introducción de GCH si aún está vacía (no pisa lo que haya escrito el docente). */
export async function asegurarIntroGCH(prisma: PrismaClient) {
  await prisma.curso.updateMany({ where: { slug: SLUG_GCH, introMensajeHtml: null, introVideoUrl: null }, data: INTRO_GCH });
}
