"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sesionActual, sesionDocente } from "@/lib/auth-guards";
import { sanitizarHtml } from "@/lib/sanitize";
import { capituloSchema } from "@/lib/intro";
import { esRutaLocal } from "@/lib/video";
import { accesoCurso, exigirGestion, puedeVer } from "../services/permisos";
import type { ActionResult } from "../types";

const urlOpcional = (campo: string) =>
  z
    .string()
    .trim()
    .max(1000)
    .transform((v) => v || null)
    .nullable()
    .optional()
    .refine((v) => !v || /^https:\/\/\S+$/i.test(v) || esRutaLocal(v), `${campo}: usa un enlace https://… o una ruta del sitio como /videos/intro.mp4`);

const introSchema = z.object({
  cursoId: z.number().int().positive(),
  titulo: z.string().trim().max(160).optional().nullable(),
  videoUrl: urlOpcional("Video"),
  portadaUrl: urlOpcional("Portada"),
  duracionSeg: z.number().int().min(0).max(6 * 3600).nullable().optional(),
  mensajeHtml: z.string().max(100_000).optional().nullable(),
  aprendizajes: z.array(z.string().trim().min(1).max(300)).max(12, "Máximo 12 aprendizajes"),
  capitulos: z.array(capituloSchema).max(30, "Máximo 30 capítulos"),
  obligatoria: z.boolean(),
});

/** Guarda la introducción del curso (docente del curso o administrador). */
export async function guardarIntro(input: z.input<typeof introSchema>): Promise<ActionResult> {
  try {
    const usuario = await sesionDocente();
    const v = introSchema.parse(input);
    await exigirGestion(usuario, v.cursoId);
    const capitulos = [...v.capitulos].sort((a, b) => a.seg - b.seg);
    if (new Set(capitulos.map((c) => c.seg)).size !== capitulos.length) {
      return { ok: false, error: "Hay dos capítulos que empiezan en el mismo segundo." };
    }
    await prisma.curso.update({
      where: { id: v.cursoId },
      data: {
        introTitulo: v.titulo || null,
        introVideoUrl: v.videoUrl ?? null,
        introPortadaUrl: v.portadaUrl ?? null,
        introDuracionSeg: v.duracionSeg || null,
        introMensajeHtml: sanitizarHtml(v.mensajeHtml) || null,
        introAprendizajes: v.aprendizajes,
        introCapitulos: capitulos.length ? (capitulos as unknown as Prisma.InputJsonValue) : Prisma.DbNull,
        introObligatoria: v.obligatoria,
      },
    });
    revalidatePath("/curso", "layout");
    revalidatePath("/docente");
    revalidatePath("/cursos");
    return { ok: true, data: undefined };
  } catch (e) {
    if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Datos inválidos." };
    console.error("[intro]", e);
    return { ok: false, error: e instanceof Error ? e.message : "No se pudo guardar la introducción." };
  }
}

const registroSchema = z.object({
  cursoId: z.number().int().positive(),
  avance: z.number().min(0).max(100).optional(),
});

/**
 * Registra que el usuario abrió la introducción y, si el video es .mp4, cuánto vio.
 * Idempotente: guarda el mayor avance y la fecha en que llegó al final (≥ 90 %).
 */
export async function registrarIntro(input: z.input<typeof registroSchema>): Promise<ActionResult> {
  try {
    const usuario = await sesionActual();
    const { cursoId, avance } = registroSchema.parse(input);
    const curso = await prisma.curso.findUnique({ where: { id: cursoId }, select: { estado: true } });
    if (!curso || !puedeVer(await accesoCurso(usuario, cursoId), curso.estado)) {
      return { ok: false, error: "No tienes acceso a este curso." };
    }
    const pctVisto = Math.round(avance ?? 0);
    const previo = await prisma.introVista.findUnique({ where: { usuarioId_cursoId: { usuarioId: usuario.id, cursoId } } });
    const nuevoAvance = Math.max(previo?.avanceVideo ?? 0, pctVisto);
    const completo = previo?.videoCompleto ?? (nuevoAvance >= 90 ? new Date() : null);
    await prisma.introVista.upsert({
      where: { usuarioId_cursoId: { usuarioId: usuario.id, cursoId } },
      create: { usuarioId: usuario.id, cursoId, avanceVideo: nuevoAvance, videoCompleto: completo },
      update: { avanceVideo: nuevoAvance, videoCompleto: completo },
    });
    return { ok: true, data: undefined };
  } catch (e) {
    console.error("[intro:registro]", e);
    return { ok: false, error: "No se pudo registrar la visita." };
  }
}
