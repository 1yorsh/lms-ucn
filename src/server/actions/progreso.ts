"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sesionActual } from "@/lib/auth-guards";
import { calificar, parseQuiz, type Opcion } from "@/lib/quiz";
import type { ProgresoLite } from "@/lib/progress-engine";
import { verificarAcceso } from "../services/acceso";
import type { ActionResult } from "../types";

const idSchema = z.coerce.number().int().positive();
const opcionSchema = z.enum(["A", "B", "C"]);

function errorMsg(e: unknown) {
  return e instanceof Error ? e.message : "Ocurrió un error inesperado.";
}

function aLite(p: { itemId: number; completado: boolean; puntajeActividad: number | null; fechaCompletado: Date | null }): ProgresoLite {
  return { ...p, fechaCompletado: p.fechaCompletado?.toISOString() ?? null };
}

const puntajeSchema = z.coerce.number().min(0).max(100).transform((n) => Math.round(n));

/**
 * Marca un Video, Lectura o actividad interactiva como completado (idempotente gracias al índice único).
 * Las actividades interactivas (simuladores en /actividades) informan además su puntaje: se guarda el mejor.
 */
export async function marcarCompletado(itemIdRaw: number, puntajeRaw?: number): Promise<ActionResult<ProgresoLite>> {
  try {
    const usuario = await sesionActual();
    const itemId = idSchema.parse(itemIdRaw);
    const { item, previo } = await verificarAcceso(usuario, itemId);

    if (item.tipoContenido === "ActividadHTML" && parseQuiz(item.datosJson).length > 0) {
      return { ok: false, error: "Responde el quiz para completar esta actividad." };
    }
    const puntaje = item.tipoContenido === "ActividadHTML" && puntajeRaw != null ? puntajeSchema.parse(puntajeRaw) : null;

    if (puntaje !== null) {
      const mejor = Math.max(puntaje, previo?.puntajeActividad ?? 0);
      const fecha = previo?.fechaCompletado ?? new Date();
      const p = await prisma.progresoEstudiante.upsert({
        where: { usuarioId_itemId: { usuarioId: usuario.id, itemId } },
        create: {
          usuarioId: usuario.id,
          correoEstudiante: usuario.email!.toLowerCase(),
          moduloId: item.moduloId,
          leccionId: item.leccionId,
          itemId,
          completado: true,
          puntajeActividad: puntaje,
          intentos: 1,
          fechaCompletado: fecha,
        },
        update: { completado: true, puntajeActividad: mejor, intentos: { increment: 1 }, fechaCompletado: fecha },
      });
      revalidatePath("/docente");
      return { ok: true, data: aLite(p) };
    }
    if (previo?.completado) return { ok: true, data: aLite(previo) };

    const ahora = new Date();
    const p = await prisma.progresoEstudiante.upsert({
      where: { usuarioId_itemId: { usuarioId: usuario.id, itemId } },
      create: {
        usuarioId: usuario.id,
        correoEstudiante: usuario.email!.toLowerCase(),
        moduloId: item.moduloId,
        leccionId: item.leccionId,
        itemId,
        completado: true,
        fechaCompletado: ahora,
      },
      update: { completado: true, fechaCompletado: ahora },
    });
    revalidatePath("/docente");
    return { ok: true, data: aLite(p) };
  } catch (e) {
    return { ok: false, error: errorMsg(e) };
  }
}

/** Valida una respuesta en el servidor y devuelve la retroalimentación (fb). */
export async function validarRespuesta(
  itemIdRaw: number,
  num: number,
  opcionRaw: Opcion,
): Promise<ActionResult<{ correcta: boolean; respuestaCorrecta: Opcion; fb: string }>> {
  try {
    const usuario = await sesionActual();
    const itemId = idSchema.parse(itemIdRaw);
    const opcion = opcionSchema.parse(opcionRaw);
    const { item } = await verificarAcceso(usuario, itemId);
    const pregunta = parseQuiz(item.datosJson).find((p) => p.num === num);
    if (!pregunta) return { ok: false, error: "La pregunta no existe." };
    return { ok: true, data: { correcta: pregunta.ok === opcion, respuestaCorrecta: pregunta.ok, fb: pregunta.fb } };
  } catch (e) {
    return { ok: false, error: errorMsg(e) };
  }
}

const respuestasSchema = z.record(z.string(), opcionSchema);

/**
 * Recalcula la nota en el servidor (nunca se confía en el cliente) y guarda
 * el mejor puntaje. La fecha de completado se conserva entre reintentos.
 */
export async function enviarQuiz(
  itemIdRaw: number,
  respuestasRaw: Record<number, Opcion>,
): Promise<ActionResult<{ nota: number; aciertos: number; total: number; progreso: ProgresoLite }>> {
  try {
    const usuario = await sesionActual();
    const itemId = idSchema.parse(itemIdRaw);
    const respuestas = Object.fromEntries(
      Object.entries(respuestasSchema.parse(respuestasRaw)).map(([k, v]) => [Number(k), v]),
    ) as Record<number, Opcion>;
    const { item, previo } = await verificarAcceso(usuario, itemId);
    if (item.tipoContenido !== "ActividadHTML") return { ok: false, error: "Esta píldora no es un quiz." };

    const preguntas = parseQuiz(item.datosJson);
    if (preguntas.length === 0) return { ok: false, error: "El quiz no tiene preguntas configuradas." };
    const faltantes = preguntas.filter((p) => !respuestas[p.num]);
    if (faltantes.length) return { ok: false, error: "Responde todas las preguntas antes de enviar." };

    const { nota, aciertos, total } = calificar(preguntas, respuestas);
    const mejor = Math.max(nota, previo?.puntajeActividad ?? 0);
    const fecha = previo?.fechaCompletado ?? new Date();

    const p = await prisma.progresoEstudiante.upsert({
      where: { usuarioId_itemId: { usuarioId: usuario.id, itemId } },
      create: {
        usuarioId: usuario.id,
        correoEstudiante: usuario.email!.toLowerCase(),
        moduloId: item.moduloId,
        leccionId: item.leccionId,
        itemId,
        completado: true,
        puntajeActividad: nota,
        intentos: 1,
        fechaCompletado: fecha,
      },
      update: { completado: true, puntajeActividad: mejor, intentos: { increment: 1 }, fechaCompletado: fecha },
    });
    revalidatePath("/docente");
    return { ok: true, data: { nota, aciertos, total, progreso: aLite(p) } };
  } catch (e) {
    return { ok: false, error: errorMsg(e) };
  }
}
