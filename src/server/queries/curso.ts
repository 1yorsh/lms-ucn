import "server-only";
import { prisma } from "@/lib/prisma";
import { sanitizarHtml } from "@/lib/sanitize";
import { parseQuiz, toPublic } from "@/lib/quiz";
import { parseAdjuntos, parseRubrica } from "@/lib/archivos";
import type { ProgresoLite } from "@/lib/progress-engine";
import type { ModuloCurso, ModuloResumen } from "../types";

export async function getModulos(cursoId: number, { incluirBorradores = false } = {}): Promise<ModuloResumen[]> {
  return prisma.modulo.findMany({
    where: { cursoId, ...(incluirBorradores ? {} : { estado: "Publicado" as const }) },
    orderBy: [{ orden: "asc" }, { id: "asc" }],
    select: { id: true, codigo: true, title: true, orden: true, estado: true },
  });
}

/** Módulo completo para el visor del estudiante. Los quizzes viajan SIN respuestas correctas. */
export async function getModuloCurso(
  moduloId: number,
  { incluirBorradores = false, cursoId }: { incluirBorradores?: boolean; cursoId?: number } = {},
): Promise<ModuloCurso | null> {
  const m = await prisma.modulo.findFirst({
    where: { id: moduloId, ...(cursoId ? { cursoId } : {}), ...(incluirBorradores ? {} : { estado: "Publicado" as const }) },
    include: {
      lecciones: {
        orderBy: [{ orden: "asc" }, { id: "asc" }],
        include: { items: { orderBy: [{ orden: "asc" }, { id: "asc" }] } },
      },
    },
  });
  if (!m) return null;
  return {
    id: m.id,
    codigo: m.codigo,
    title: m.title,
    descripcion: m.descripcion,
    estado: m.estado,
    bloqueoSecuencial: m.bloqueoSecuencial,
    leccionesReqDesafio: m.leccionesReqDesafio,
    lecciones: m.lecciones.map((l) => ({
      id: l.id,
      subgrupo: l.subgrupo,
      title: l.title,
      objetivo: l.objetivo,
      orden: l.orden,
      items: l.items.map((i) => ({
        id: i.id,
        leccionId: i.leccionId,
        title: i.title,
        tipoContenido: i.tipoContenido,
        duracionMin: i.duracionMin,
        orden: i.orden,
        pideEntrega: i.pideEntrega,
        urlVideo: i.urlVideo,
        contenidoHtml: sanitizarHtml(i.contenidoHtml),
        preguntas: i.tipoContenido === "ActividadHTML" ? toPublic(parseQuiz(i.datosJson)) : [],
        adjuntos: parseAdjuntos(i.adjuntosJson),
        entrega: i.pideEntrega ? { rubrica: parseRubrica(i.rubricaJson), fechaLimite: i.fechaLimite?.toISOString() ?? null } : null,
      })),
    })),
  };
}

export async function getProgresoModulo(usuarioId: string, moduloId: number): Promise<ProgresoLite[]> {
  const rows = await prisma.progresoEstudiante.findMany({
    where: { usuarioId, moduloId },
    select: { itemId: true, completado: true, puntajeActividad: true, fechaCompletado: true },
  });
  return rows.map((r) => ({ ...r, fechaCompletado: r.fechaCompletado?.toISOString() ?? null }));
}

/** Fechas de completado de las últimas 48 h (el navegador filtra "hoy" en su zona horaria). */
export async function getCompletadosRecientes(usuarioId: string): Promise<string[]> {
  const rows = await prisma.progresoEstudiante.findMany({
    where: { usuarioId, completado: true, fechaCompletado: { gte: new Date(Date.now() - 48 * 3600 * 1000) } },
    select: { fechaCompletado: true },
  });
  return rows.map((r) => r.fechaCompletado!.toISOString());
}

/** Avance del usuario por curso (módulos publicados) para las fichas del portafolio. */
export async function getAvanceCursos(usuarioId: string, cursoIds: number[]) {
  const avance: Record<number, { modulos: number; totalItems: number; completados: number }> = {};
  await Promise.all(
    cursoIds.map(async (cursoId) => {
      const publicados = { modulo: { cursoId, estado: "Publicado" as const } };
      const [modulos, totalItems, completados] = await Promise.all([
        prisma.modulo.count({ where: { cursoId, estado: "Publicado" } }),
        prisma.itemContenido.count({ where: publicados }),
        prisma.progresoEstudiante.count({ where: { usuarioId, completado: true, ...publicados } }),
      ]);
      avance[cursoId] = { modulos, totalItems, completados };
    }),
  );
  return avance;
}
