"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sesionDocente } from "@/lib/auth-guards";
import { eventoSchema, fechaSchema } from "@/lib/semanas";
import { exigirGestion } from "../services/permisos";
import type { ActionResult } from "../types";

const id = z.number().int().positive();

const semanaSchema = z.object({
  cursoId: id,
  /** null = semana nueva (se agrega al final). */
  semanaId: id.nullable(),
  inicio: fechaSchema.refine((f) => new Date(`${f}T00:00:00Z`).getUTCDay() === 1, "La semana debe partir un lunes."),
  ciclo: z.string().trim().max(120).nullable(),
  tema: z.string().trim().min(1, "Escribe el tema de la semana.").max(200),
  tareas: z.array(z.string().trim().min(1).max(300)).max(20, "Máximo 20 tareas por semana."),
  leccionIds: z.array(id).max(20, "Máximo 20 lecciones por semana."),
  eventos: z.array(eventoSchema).max(20, "Máximo 20 actividades por semana."),
});

function fallo(e: unknown, generico: string): { ok: false; error: string } {
  if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Datos inválidos." };
  console.error("[semanas]", e);
  return { ok: false, error: e instanceof Error ? e.message : generico };
}

function refrescar() {
  revalidatePath("/curso", "layout");
  revalidatePath("/docente");
}

/** Crea o actualiza una semana del calendario. Devuelve su id. */
export async function guardarSemana(input: z.input<typeof semanaSchema>): Promise<ActionResult<number>> {
  try {
    const usuario = await sesionDocente();
    const { cursoId, semanaId, inicio, ...v } = semanaSchema.parse(input);
    await exigirGestion(usuario, cursoId);

    const leccionIds = [...new Set(v.leccionIds)];
    const propias = await prisma.leccion.count({ where: { id: { in: leccionIds }, modulo: { cursoId } } });
    if (propias !== leccionIds.length) return { ok: false, error: "Una de las lecciones ya no existe en este curso. Recarga la página." };

    const data = { ...v, ciclo: v.ciclo || null, leccionIds, eventos: [...v.eventos].sort((a, b) => a.fecha.localeCompare(b.fecha)), inicio: new Date(`${inicio}T00:00:00Z`) };
    const repetida = await prisma.semanaCurso.findFirst({ where: { cursoId, inicio: data.inicio, ...(semanaId ? { id: { not: semanaId } } : {}) }, select: { numero: true } });
    if (repetida) return { ok: false, error: `La semana ${repetida.numero} ya parte ese lunes.` };

    let guardada: number;
    if (semanaId) {
      const { count } = await prisma.semanaCurso.updateMany({ where: { id: semanaId, cursoId }, data });
      if (!count) return { ok: false, error: "Esa semana ya no existe. Recarga la página." };
      guardada = semanaId;
    } else {
      const max = await prisma.semanaCurso.aggregate({ where: { cursoId }, _max: { numero: true } });
      guardada = (await prisma.semanaCurso.create({ data: { ...data, cursoId, numero: (max._max.numero ?? 0) + 1 } })).id;
    }
    refrescar();
    return { ok: true, data: guardada };
  } catch (e) {
    return fallo(e, "No se pudo guardar la semana.");
  }
}

/** Elimina la última semana (sólo la última, para que la numeración no quede con saltos). */
export async function eliminarUltimaSemana(input: { cursoId: number; semanaId: number }): Promise<ActionResult> {
  try {
    const usuario = await sesionDocente();
    const { cursoId, semanaId } = z.object({ cursoId: id, semanaId: id }).parse(input);
    await exigirGestion(usuario, cursoId);
    const ultima = await prisma.semanaCurso.findFirst({ where: { cursoId }, orderBy: { numero: "desc" }, select: { id: true } });
    if (ultima?.id !== semanaId) return { ok: false, error: "Sólo se puede eliminar la última semana." };
    await prisma.semanaCurso.delete({ where: { id: semanaId } });
    refrescar();
    return { ok: true, data: undefined };
  } catch (e) {
    return fallo(e, "No se pudo eliminar la semana.");
  }
}

/** Muestra u oculta «Tu semana» a los estudiantes. */
export async function publicarSemanas(input: { cursoId: number; visible: boolean }): Promise<ActionResult> {
  try {
    const usuario = await sesionDocente();
    const { cursoId, visible } = z.object({ cursoId: id, visible: z.boolean() }).parse(input);
    await exigirGestion(usuario, cursoId);
    await prisma.curso.update({ where: { id: cursoId }, data: { semanasVisibles: visible } });
    refrescar();
    return { ok: true, data: undefined };
  } catch (e) {
    return fallo(e, "No se pudo cambiar la visibilidad.");
  }
}
