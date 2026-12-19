"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sesionActual } from "@/lib/auth-guards";
import { verificarAcceso } from "../services/acceso";
import { accesoCurso, gestiona, puedeVer } from "../services/permisos";
import { aPreguntaVista, incluirPregunta } from "../queries/preguntas";
import type { ActionResult, PreguntaVista } from "../types";

const idSchema = z.coerce.number().int().positive();
const textoSchema = z
  .string()
  .trim()
  .min(3, "Escribe al menos 3 caracteres.")
  .max(3000, "El texto es muy largo (máximo 3000 caracteres).");

type Usuario = { id: string; rol: string };

function errorMsg(e: unknown) {
  if (e instanceof z.ZodError) return e.issues[0]?.message ?? "Datos inválidos.";
  return e instanceof Error ? e.message : "Ocurrió un error inesperado.";
}

/**
 * ¿Puede ver (y escribir en) las preguntas de esta píldora?
 * Docente y admin del curso: siempre. Estudiante: si la píldora está desbloqueada para él.
 */
async function accesoPildora(usuario: Usuario, itemId: number) {
  const item = await prisma.itemContenido.findUnique({
    where: { id: itemId },
    select: { id: true, modulo: { select: { cursoId: true, curso: { select: { estado: true } } } } },
  });
  if (!item) throw new Error("La píldora no existe o fue eliminada.");
  const cursoId = item.modulo.cursoId;
  const acceso = await accesoCurso(usuario, cursoId);
  if (gestiona(acceso)) return { cursoId, moderador: true };
  if (!puedeVer(acceso, item.modulo.curso.estado)) throw new Error("No estás inscrito en este curso o aún no está abierto.");
  await verificarAcceso(usuario, itemId); // aplica los bloqueos de la secuencia
  return { cursoId, moderador: false };
}

function refrescar() {
  revalidatePath("/docente");
}

/** Preguntas de una píldora, de la más nueva a la más antigua, con sus respuestas. */
export async function listarPreguntas(itemIdRaw: number): Promise<ActionResult<{ preguntas: PreguntaVista[]; moderador: boolean }>> {
  try {
    const usuario = await sesionActual();
    const itemId = idSchema.parse(itemIdRaw);
    const { moderador } = await accesoPildora(usuario, itemId);
    const filas = await prisma.preguntaPildora.findMany({
      where: { itemId },
      orderBy: { createdAt: "desc" },
      include: incluirPregunta,
    });
    return { ok: true, data: { preguntas: filas.map((f) => aPreguntaVista(f, usuario.id)), moderador } };
  } catch (e) {
    return { ok: false, error: errorMsg(e) };
  }
}

export async function preguntar(itemIdRaw: number, textoRaw: string): Promise<ActionResult<PreguntaVista>> {
  try {
    const usuario = await sesionActual();
    const itemId = idSchema.parse(itemIdRaw);
    const texto = textoSchema.parse(textoRaw);
    const { cursoId } = await accesoPildora(usuario, itemId);
    const fila = await prisma.preguntaPildora.create({
      data: { cursoId, itemId, usuarioId: usuario.id, texto },
      include: incluirPregunta,
    });
    refrescar();
    return { ok: true, data: aPreguntaVista(fila, usuario.id) };
  } catch (e) {
    return { ok: false, error: errorMsg(e) };
  }
}

/** Responde una pregunta. La primera respuesta del docente la marca como respondida. */
export async function responder(preguntaIdRaw: number, textoRaw: string): Promise<ActionResult<PreguntaVista>> {
  try {
    const usuario = await sesionActual();
    const preguntaId = idSchema.parse(preguntaIdRaw);
    const texto = textoSchema.parse(textoRaw);
    const pregunta = await prisma.preguntaPildora.findUnique({ where: { id: preguntaId }, select: { itemId: true, respondida: true } });
    if (!pregunta) throw new Error("La pregunta ya no existe.");
    const { moderador } = await accesoPildora(usuario, pregunta.itemId);

    const fila = await prisma.$transaction(async (tx) => {
      await tx.respuestaPildora.create({ data: { preguntaId, usuarioId: usuario.id, texto, esDocente: moderador } });
      return tx.preguntaPildora.update({
        where: { id: preguntaId },
        data: moderador && !pregunta.respondida ? { respondida: new Date() } : { updatedAt: new Date() },
        include: incluirPregunta,
      });
    });
    refrescar();
    return { ok: true, data: aPreguntaVista(fila, usuario.id) };
  } catch (e) {
    return { ok: false, error: errorMsg(e) };
  }
}

/** El autor puede borrar su pregunta mientras nadie la haya respondido; el docente, siempre. */
export async function borrarPregunta(preguntaIdRaw: number): Promise<ActionResult> {
  try {
    const usuario = await sesionActual();
    const preguntaId = idSchema.parse(preguntaIdRaw);
    const pregunta = await prisma.preguntaPildora.findUnique({
      where: { id: preguntaId },
      select: { itemId: true, usuarioId: true, _count: { select: { respuestas: true } } },
    });
    if (!pregunta) return { ok: true, data: undefined };
    const { moderador } = await accesoPildora(usuario, pregunta.itemId);
    if (!moderador) {
      if (pregunta.usuarioId !== usuario.id) throw new Error("Sólo puedes borrar tus propias preguntas.");
      if (pregunta._count.respuestas > 0) throw new Error("Esta pregunta ya tiene respuestas y queda para todo el curso.");
    }
    await prisma.preguntaPildora.delete({ where: { id: preguntaId } });
    refrescar();
    return { ok: true, data: undefined };
  } catch (e) {
    return { ok: false, error: errorMsg(e) };
  }
}

/** El autor puede borrar su respuesta; el docente, cualquiera. Recalcula si la pregunta sigue respondida. */
export async function borrarRespuesta(respuestaIdRaw: number): Promise<ActionResult<PreguntaVista>> {
  try {
    const usuario = await sesionActual();
    const respuestaId = idSchema.parse(respuestaIdRaw);
    const r = await prisma.respuestaPildora.findUnique({
      where: { id: respuestaId },
      select: { usuarioId: true, preguntaId: true, pregunta: { select: { itemId: true } } },
    });
    if (!r) throw new Error("La respuesta ya no existe.");
    const { moderador } = await accesoPildora(usuario, r.pregunta.itemId);
    if (!moderador && r.usuarioId !== usuario.id) throw new Error("Sólo puedes borrar tus propias respuestas.");

    const fila = await prisma.$transaction(async (tx) => {
      await tx.respuestaPildora.delete({ where: { id: respuestaId } });
      const primeraDocente = await tx.respuestaPildora.findFirst({
        where: { preguntaId: r.preguntaId, esDocente: true },
        orderBy: { createdAt: "asc" },
        select: { createdAt: true },
      });
      return tx.preguntaPildora.update({
        where: { id: r.preguntaId },
        data: { respondida: primeraDocente?.createdAt ?? null },
        include: incluirPregunta,
      });
    });
    refrescar();
    return { ok: true, data: aPreguntaVista(fila, usuario.id) };
  } catch (e) {
    return { ok: false, error: errorMsg(e) };
  }
}
