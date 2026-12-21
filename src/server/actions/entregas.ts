"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sesionActual, sesionDocente } from "@/lib/auth-guards";
import { parseRubrica, prefijoEntrega } from "@/lib/archivos";
import type { ProgresoLite } from "@/lib/progress-engine";
import { verificarAcceso } from "../services/acceso";
import { borrarBlobs, entregasPrivadas, verificarBlob } from "../services/archivos";
import { cursoDeItem, exigirGestion } from "../services/permisos";
import { aVista } from "../queries/entregas";
import type { ActionResult, EntregaVista } from "../types";

function fallo(e: unknown): { ok: false; error: string } {
  if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Datos inválidos." };
  if (!(e instanceof Error)) console.error("[entregas]", e);
  return { ok: false, error: e instanceof Error ? e.message : "Ocurrió un error inesperado." };
}

const idSchema = z.coerce.number().int().positive();

/** Cómo debe subir el navegador las entregas: al almacén privado si está configurado. */
export async function accesoEntregas(): Promise<"private" | "public"> {
  await sesionActual();
  return entregasPrivadas() ? "private" : "public";
}

/** La entrega del estudiante en sesión para una píldora (o null si aún no entrega). */
export async function miEntrega(itemIdRaw: number): Promise<ActionResult<EntregaVista | null>> {
  try {
    const usuario = await sesionActual();
    const itemId = idSchema.parse(itemIdRaw);
    const e = await prisma.entrega.findUnique({ where: { usuarioId_itemId: { usuarioId: usuario.id, itemId } }, include: { item: { select: { fechaLimite: true } } } });
    return { ok: true, data: e ? aVista(e, e.item.fechaLimite, false) : null };
  } catch (e) {
    return fallo(e);
  }
}

const envioSchema = z.object({
  itemId: idSchema,
  url: z.string().url().max(1000),
  nombre: z.string().trim().min(1).max(200),
  equipo: z.string().trim().max(500).optional().nullable(),
  comentario: z.string().trim().max(2000).optional().nullable(),
});

/**
 * Registra (o reemplaza) la entrega del estudiante después de que el navegador subió el archivo.
 * Entregar marca la píldora como completada para que el módulo siga avanzando.
 */
export async function enviarEntrega(input: z.input<typeof envioSchema>): Promise<ActionResult<{ entrega: EntregaVista; progreso: ProgresoLite }>> {
  try {
    const usuario = await sesionActual();
    const v = envioSchema.parse(input);
    const { item, previo } = await verificarAcceso(usuario, v.itemId);
    if (!item.pideEntrega) throw new Error("Esta píldora no recibe entregas.");
    const anterior = await prisma.entrega.findUnique({ where: { usuarioId_itemId: { usuarioId: usuario.id, itemId: item.id } } });
    if (anterior?.estado === "Corregida") throw new Error("Tu entrega ya fue corregida. Si necesitas cambiarla, habla con tu docente.");
    const archivo = await verificarBlob(v.url, prefijoEntrega(item.id, usuario.id));

    const datos = {
      estado: "Enviada" as const,
      archivoUrl: archivo.url,
      archivoNombre: v.nombre,
      archivoBytes: archivo.bytes,
      archivoTipo: archivo.tipo,
      equipo: v.equipo || null,
      comentarioEstudiante: v.comentario || null,
      enviadaAt: new Date(),
    };
    const entrega = await prisma.entrega.upsert({
      where: { usuarioId_itemId: { usuarioId: usuario.id, itemId: item.id } },
      create: { ...datos, usuarioId: usuario.id, itemId: item.id },
      // Una nueva versión reemplaza a la anterior: la corrección previa (si pidieron reenvío) se limpia.
      update: { ...datos, version: { increment: 1 }, rubricaJson: Prisma.DbNull, nota: null, comentarioDocente: null, corregidaAt: null, correctorId: null },
    });
    if (anterior && anterior.archivoUrl !== archivo.url) await borrarBlobs([anterior.archivoUrl]);

    const fecha = previo?.fechaCompletado ?? new Date();
    const p = await prisma.progresoEstudiante.upsert({
      where: { usuarioId_itemId: { usuarioId: usuario.id, itemId: item.id } },
      create: {
        usuarioId: usuario.id,
        correoEstudiante: usuario.email!.toLowerCase(),
        moduloId: item.moduloId,
        leccionId: item.leccionId,
        itemId: item.id,
        completado: true,
        fechaCompletado: fecha,
      },
      update: { completado: true, fechaCompletado: fecha },
    });
    revalidatePath("/docente");
    return {
      ok: true,
      data: {
        entrega: aVista(entrega, item.fechaLimite, false),
        progreso: { itemId: p.itemId, completado: p.completado, puntajeActividad: p.puntajeActividad, fechaCompletado: p.fechaCompletado?.toISOString() ?? null },
      },
    };
  } catch (e) {
    return fallo(e);
  }
}

const correccionSchema = z.object({
  entregaId: idSchema,
  /** Puntos obtenidos en cada criterio, en el mismo orden de la rúbrica. */
  puntos: z.array(z.coerce.number().min(0)),
  nota: z.coerce.number().min(1, "La nota mínima es 1,0").max(7, "La nota máxima es 7,0"),
  comentario: z.string().trim().max(5000).optional().nullable(),
  pedirReenvio: z.boolean().default(false),
});

/** El docente guarda rúbrica, nota y comentario. Con `pedirReenvio` el estudiante puede subir otra versión. */
export async function corregirEntrega(input: z.input<typeof correccionSchema>): Promise<ActionResult<EntregaVista>> {
  try {
    const usuario = await sesionDocente();
    const v = correccionSchema.parse(input);
    const e = await prisma.entrega.findUnique({ where: { id: v.entregaId }, include: { item: { select: { id: true, rubricaJson: true, fechaLimite: true } } } });
    if (!e) throw new Error("La entrega no existe.");
    await exigirGestion(usuario, await cursoDeItem(e.item.id));

    const rubrica = parseRubrica(e.item.rubricaJson);
    if (v.puntos.length !== rubrica.length) throw new Error("La rúbrica cambió. Recarga la página y vuelve a corregir.");
    const puntajes = rubrica.map((c, i) => {
      if (v.puntos[i] > c.puntos) throw new Error(`«${c.criterio}» vale como máximo ${c.puntos} puntos.`);
      return { criterio: c.criterio, puntos: v.puntos[i], max: c.puntos };
    });

    const act = await prisma.entrega.update({
      where: { id: e.id },
      data: {
        estado: v.pedirReenvio ? "Reenvio" : "Corregida",
        rubricaJson: puntajes,
        nota: Math.round(v.nota * 10) / 10,
        comentarioDocente: v.comentario || null,
        corregidaAt: new Date(),
        correctorId: usuario.id,
      },
    });
    revalidatePath("/docente");
    return { ok: true, data: aVista(act, e.item.fechaLimite) };
  } catch (e) {
    return fallo(e);
  }
}
