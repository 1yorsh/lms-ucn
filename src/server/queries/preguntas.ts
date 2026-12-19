import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { PreguntaDocente, PreguntaVista } from "../types";

const autor = { select: { id: true, nombre: true, avatarUrl: true } } as const;

export const incluirPregunta = {
  usuario: autor,
  respuestas: { orderBy: { createdAt: "asc" }, include: { usuario: autor } },
} satisfies Prisma.PreguntaPildoraInclude;

type FilaPregunta = Prisma.PreguntaPildoraGetPayload<{ include: typeof incluirPregunta }>;

export function aPreguntaVista(f: FilaPregunta, yo: string): PreguntaVista {
  return {
    id: f.id,
    texto: f.texto,
    createdAt: f.createdAt.toISOString(),
    respondida: !!f.respondida,
    autor: { nombre: f.usuario.nombre, avatarUrl: f.usuario.avatarUrl },
    esMia: f.usuario.id === yo,
    respuestas: f.respuestas.map((r) => ({
      id: r.id,
      texto: r.texto,
      createdAt: r.createdAt.toISOString(),
      esDocente: r.esDocente,
      autor: { nombre: r.usuario.nombre, avatarUrl: r.usuario.avatarUrl },
      esMia: r.usuario.id === yo,
    })),
  };
}

/** Cuántas preguntas del curso esperan respuesta del docente (para el aviso de la pestaña). */
export function contarPendientes(cursoId: number) {
  return prisma.preguntaPildora.count({ where: { cursoId, respondida: null } });
}

/**
 * Pestaña "Preguntas" del Panel Docente: primero las pendientes (la más antigua arriba),
 * luego las últimas respondidas.
 */
export async function getPreguntasCurso(cursoId: number, yo: string): Promise<{ pendientes: PreguntaDocente[]; respondidas: PreguntaDocente[] }> {
  const include = {
    ...incluirPregunta,
    item: { select: { id: true, title: true, moduloId: true, modulo: { select: { codigo: true, orden: true } }, leccion: { select: { title: true } } } },
  } satisfies Prisma.PreguntaPildoraInclude;

  const [pendientes, respondidas] = await Promise.all([
    prisma.preguntaPildora.findMany({ where: { cursoId, respondida: null }, orderBy: { createdAt: "asc" }, include }),
    prisma.preguntaPildora.findMany({ where: { cursoId, respondida: { not: null } }, orderBy: { updatedAt: "desc" }, take: 30, include }),
  ]);
  const aDocente = (f: (typeof pendientes)[number]): PreguntaDocente => ({
    ...aPreguntaVista(f, yo),
    pildora: {
      id: f.item.id,
      title: f.item.title,
      moduloId: f.item.moduloId,
      moduloCodigo: f.item.modulo.codigo,
      moduloOrden: f.item.modulo.orden,
      leccion: f.item.leccion.title,
    },
  });
  return { pendientes: pendientes.map(aDocente), respondidas: respondidas.map(aDocente) };
}
