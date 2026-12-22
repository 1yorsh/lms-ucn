"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sesionAdmin, sesionDocente } from "@/lib/auth-guards";
import { PREFIJO_TUTORIALES } from "@/lib/archivos";
import { slugificar } from "@/lib/catalogo";
import { IDS_GRUPO, IDS_TAB } from "@/lib/tutoriales";
import { borrarBlobs, verificarBlob } from "../services/archivos";
import type { ActionResult } from "../types";

/** Marca un tutorial como visto por el docente. Idempotente: conserva la primera fecha. */
export async function marcarTutorialVisto(slug: string): Promise<ActionResult> {
  try {
    const usuario = await sesionDocente();
    const existe = await prisma.tutorial.count({ where: { slug: z.string().parse(slug), visible: true } });
    if (!existe) return { ok: false, error: "Ese tutorial no existe." };
    await prisma.tutorialVisto.upsert({
      where: { usuarioId_slug: { usuarioId: usuario.id, slug } },
      create: { usuarioId: usuario.id, slug },
      update: {},
    });
    revalidatePath("/docente/desarrollo", "layout");
    return { ok: true, data: undefined };
  } catch (e) {
    console.error("[tutoriales]", e);
    return { ok: false, error: "No se pudo guardar el avance." };
  }
}

// ======================= ADMINISTRACIÓN (sólo ADMIN) =======================
async function comoAdmin<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    await sesionAdmin();
    const data = await fn();
    revalidatePath("/admin", "layout");
    revalidatePath("/docente", "layout");
    return { ok: true, data };
  } catch (e) {
    if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Datos inválidos." };
    console.error("[tutoriales:admin]", e);
    return { ok: false, error: e instanceof Error ? e.message : "No se pudo guardar." };
  }
}

const idSchema = z.number().int().positive();
const tutorialSchema = z.object({
  id: idSchema.optional(),
  titulo: z.string().trim().min(3, "El título debe tener al menos 3 caracteres").max(120, "El título admite hasta 120 caracteres"),
  resumen: z.string().trim().max(200, "El resumen admite hasta 200 caracteres"),
  grupo: z.enum(IDS_GRUPO),
  tab: z.enum(IDS_TAB),
  videoUrl: z.string().trim().min(1, "Sube el video del tutorial").max(1000),
  portadaUrl: z.string().trim().max(1000).nullable(),
  duracionSeg: z.number().int().min(0).max(6 * 3600),
  pasos: z.array(z.string().trim().min(1).max(300, "Cada paso admite hasta 300 caracteres")).max(20, "Máximo 20 pasos"),
  nota: z.string().trim().max(400, "La nota admite hasta 400 caracteres").transform((v) => v || null),
  visible: z.boolean(),
});

/** Un archivo nuevo debe estar en la carpeta de tutoriales y ser del tipo esperado. */
async function verificarArchivo(url: string, clase: "video" | "image") {
  const { tipo } = await verificarBlob(url, PREFIJO_TUTORIALES);
  if (!tipo?.startsWith(`${clase}/`)) throw new Error(clase === "video" ? "El archivo subido no es un video." : "La portada debe ser una imagen.");
}

async function slugLibre(titulo: string) {
  const base = slugificar(titulo) || "tutorial";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await prisma.tutorial.count({ where: { slug } }))) return slug;
  }
}

const ultimoOrden = async (grupo: string) => ((await prisma.tutorial.aggregate({ where: { grupo }, _max: { orden: true } }))._max.orden ?? 0) + 1;

/** Crea un tutorial o guarda sus cambios. Si se reemplaza el video o la portada, borra el archivo anterior. */
export async function guardarTutorial(input: z.input<typeof tutorialSchema>): Promise<ActionResult<{ id: number }>> {
  return comoAdmin(async () => {
    const { id, ...v } = tutorialSchema.parse(input);
    const previo = id ? await prisma.tutorial.findUnique({ where: { id } }) : null;
    if (id && !previo) throw new Error("Ese tutorial ya no existe.");
    if (v.videoUrl !== previo?.videoUrl) await verificarArchivo(v.videoUrl, "video");
    if (v.portadaUrl && v.portadaUrl !== previo?.portadaUrl) await verificarArchivo(v.portadaUrl, "image");

    if (!previo) {
      const t = await prisma.tutorial.create({ data: { ...v, slug: await slugLibre(v.titulo), orden: await ultimoOrden(v.grupo) } });
      return { id: t.id };
    }
    const orden = v.grupo === previo.grupo ? previo.orden : await ultimoOrden(v.grupo);
    await prisma.tutorial.update({ where: { id: previo.id }, data: { ...v, orden } });
    await borrarBlobs([
      previo.videoUrl !== v.videoUrl ? previo.videoUrl : null,
      previo.portadaUrl !== v.portadaUrl ? previo.portadaUrl : null,
    ]);
    return { id: previo.id };
  });
}

export async function mostrarTutorial(idRaw: number, visible: boolean): Promise<ActionResult> {
  return comoAdmin(async () => {
    await prisma.tutorial.update({ where: { id: idSchema.parse(idRaw) }, data: { visible: z.boolean().parse(visible) } });
    return undefined;
  });
}

/** Sube o baja un tutorial dentro de su grupo. */
export async function moverTutorial(idRaw: number, dir: -1 | 1): Promise<ActionResult> {
  return comoAdmin(async () => {
    const t = await prisma.tutorial.findUniqueOrThrow({ where: { id: idSchema.parse(idRaw) } });
    const ids = (await prisma.tutorial.findMany({ where: { grupo: t.grupo }, orderBy: [{ orden: "asc" }, { id: "asc" }], select: { id: true } })).map((x) => x.id);
    const i = ids.indexOf(t.id);
    const j = i + (dir === 1 ? 1 : -1);
    if (j < 0 || j >= ids.length) return undefined;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    await prisma.$transaction(ids.map((id, n) => prisma.tutorial.update({ where: { id }, data: { orden: n + 1 } })));
    return undefined;
  });
}
