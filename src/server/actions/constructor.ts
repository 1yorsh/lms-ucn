"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sesionDocente } from "@/lib/auth-guards";
import { cursoDeItem, cursoDeLeccion, cursoDeModulo, exigirGestion } from "../services/permisos";
import { sanitizarHtml } from "@/lib/sanitize";
import { resolverActividad } from "@/lib/actividad";
import { parseQuiz, quizSchema } from "@/lib/quiz";
import { esRutaLocal } from "@/lib/video";
import { ALMACEN_LOCAL, adjuntoSchema, parseAdjuntos, prefijoContenido, rubricaSchema } from "@/lib/archivos";
import { rutaDeUrl } from "../services/almacen-local";
import { borrarBlobs } from "../services/archivos";
import type { ActionResult } from "../types";

type Entidad = "modulo" | "leccion" | "item";

function revalidar() {
  revalidatePath("/docente");
  revalidatePath("/curso");
}

type UsuarioSesion = Awaited<ReturnType<typeof sesionDocente>>;

async function ejecutar<T>(fn: (usuario: UsuarioSesion) => Promise<T>): Promise<ActionResult<T>> {
  try {
    const usuario = await sesionDocente();
    return { ok: true, data: await fn(usuario) };
  } catch (e) {
    if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Datos inválidos." };
    console.error("[constructor]", e);
    return { ok: false, error: e instanceof Error ? e.message : "No se pudo guardar." };
  }
}

const cursoDeEntidad = (entidad: Entidad, id: number) =>
  entidad === "modulo" ? cursoDeModulo(id) : entidad === "leccion" ? cursoDeLeccion(id) : cursoDeItem(id);

// ======================= MÓDULOS =======================
const moduloSchema = z.object({
  id: z.number().int().positive().optional(),
  cursoId: z.number().int().positive(),
  title: z.string().trim().min(3, "El título del módulo debe tener al menos 3 caracteres").max(200),
  descripcion: z.string().trim().max(2000).optional().nullable(),
  estado: z.enum(["Borrador", "Publicado"]),
  bloqueoSecuencial: z.boolean(),
  leccionesReqDesafio: z.coerce.number().int().min(0, "Mínimo 0").max(50),
});

export async function guardarModulo(input: z.input<typeof moduloSchema>) {
  return ejecutar(async (usuario) => {
    const { id, cursoId, ...data } = moduloSchema.parse(input);
    await exigirGestion(usuario, id ? await cursoDeModulo(id) : cursoId);
    let res;
    if (id) {
      res = await prisma.modulo.update({ where: { id }, data });
    } else {
      const todos = await prisma.modulo.findMany({ where: { cursoId }, select: { codigo: true, orden: true } });
      const maxCodigo = Math.max(0, ...todos.map((m) => Number(m.codigo.match(/(\d+)/)?.[1] ?? 0)));
      const maxOrden = Math.max(0, ...todos.map((m) => m.orden));
      res = await prisma.modulo.create({
        data: { ...data, cursoId, codigo: `MOD-${String(maxCodigo + 1).padStart(2, "0")}`, orden: maxOrden + 1 },
      });
    }
    revalidar();
    return { id: res.id };
  });
}

// ======================= LECCIONES =======================
const leccionSchema = z.object({
  id: z.number().int().positive().optional(),
  moduloId: z.number().int().positive(),
  subgrupo: z.string().trim().min(1, "La unidad / subgrupo es obligatoria").max(200),
  title: z.string().trim().min(3, "El título de la lección es obligatorio").max(200),
  objetivo: z.string().trim().max(2000).optional().nullable(),
});

export async function guardarLeccion(input: z.input<typeof leccionSchema>) {
  return ejecutar(async (usuario) => {
    const { id, moduloId, ...data } = leccionSchema.parse(input);
    await exigirGestion(usuario, id ? await cursoDeLeccion(id) : await cursoDeModulo(moduloId));
    let res;
    if (id) {
      res = await prisma.leccion.update({ where: { id }, data });
    } else {
      const max = await prisma.leccion.aggregate({ where: { moduloId }, _max: { orden: true } });
      res = await prisma.leccion.create({ data: { ...data, moduloId, orden: (max._max.orden ?? 0) + 1 } });
    }
    revalidar();
    return { id: res.id };
  });
}

// ======================= PÍLDORAS =======================
const itemSchema = z
  .object({
    id: z.number().int().positive().optional(),
    leccionId: z.number().int().positive(),
    title: z.string().trim().min(3, "El título de la píldora es obligatorio").max(250),
    tipoContenido: z.enum(["Video", "Lectura", "ActividadHTML"]),
    duracionMin: z.coerce.number().int().min(0).max(600),
    urlVideo: z.string().trim().max(1000).optional().nullable(),
    contenidoHtml: z.string().max(200_000).optional().nullable(),
    preguntas: quizSchema.optional(),
    adjuntos: z.array(adjuntoSchema).max(20, "Máximo 20 archivos por píldora").default([]),
    pideEntrega: z.boolean().default(false),
    rubrica: rubricaSchema.default([]),
    fechaLimite: z.string().trim().max(40).optional().nullable(),
  })
  .superRefine((v, ctx) => {
    if (v.tipoContenido === "Video") {
      const ok = !!v.urlVideo && (/^https?:\/\/\S+$/i.test(v.urlVideo) || esRutaLocal(v.urlVideo));
      if (!ok) ctx.addIssue({ code: "custom", path: ["urlVideo"], message: "Ingresa una URL de video válida (https://… o /videos/…)" });
    }
    if (v.tipoContenido === "ActividadHTML" && v.urlVideo && !resolverActividad(v.urlVideo)) {
      ctx.addIssue({ code: "custom", path: ["urlVideo"], message: "La actividad interactiva debe ser /actividades/… o un enlace https://…" });
    }
    if (v.pideEntrega && v.rubrica.length === 0) {
      ctx.addIssue({ code: "custom", path: ["rubrica"], message: "Agrega al menos un criterio a la rúbrica de la entrega." });
    }
    if (v.fechaLimite && Number.isNaN(Date.parse(v.fechaLimite))) {
      ctx.addIssue({ code: "custom", path: ["fechaLimite"], message: "La fecha límite no es válida." });
    }
  });

/** Los archivos subidos deben estar en la carpeta del curso dentro del almacén. */
function esArchivoDelCurso(url: string, cursoId: number) {
  if (ALMACEN_LOCAL && url.startsWith("/")) return !!rutaDeUrl(url)?.startsWith(prefijoContenido(cursoId));
  try {
    const u = new URL(url);
    return u.hostname.endsWith(".blob.vercel-storage.com") && decodeURIComponent(u.pathname.slice(1)).startsWith(prefijoContenido(cursoId));
  } catch {
    return false;
  }
}

export async function guardarItem(input: z.input<typeof itemSchema>) {
  return ejecutar(async (usuario) => {
    const { id, leccionId, preguntas, adjuntos, pideEntrega, rubrica, fechaLimite, ...v } = itemSchema.parse(input);
    const cursoId = id ? await cursoDeItem(id) : await cursoDeLeccion(leccionId);
    await exigirGestion(usuario, cursoId);
    if (adjuntos.some((a) => !esArchivoDelCurso(a.url, cursoId))) throw new Error("Hay un archivo adjunto que no pertenece a este curso.");
    const previo = id ? await prisma.itemContenido.findUnique({ where: { id }, select: { urlVideo: true, adjuntosJson: true, datosJson: true } }) : null;
    const leccion = await prisma.leccion.findUniqueOrThrow({ where: { id: leccionId }, select: { moduloId: true } });

    // Renumerar preguntas P1..Pn al serializar a datos_json
    const datos = v.tipoContenido === "ActividadHTML" ? (preguntas ?? []).map((p, i) => ({ ...p, num: i + 1 })) : null;
    const data = {
      title: v.title,
      tipoContenido: v.tipoContenido,
      duracionMin: v.duracionMin,
      urlVideo: v.tipoContenido === "Video" ? v.urlVideo! : v.tipoContenido === "ActividadHTML" ? resolverActividad(v.urlVideo) : null,
      contenidoHtml: sanitizarHtml(v.contenidoHtml) || null,
      datosJson: datos === null ? Prisma.DbNull : (datos as Prisma.InputJsonValue),
      adjuntosJson: adjuntos.length ? (adjuntos as Prisma.InputJsonValue) : Prisma.DbNull,
      pideEntrega,
      rubricaJson: pideEntrega || rubrica.length ? (rubrica as Prisma.InputJsonValue) : Prisma.DbNull,
      fechaLimite: pideEntrega && fechaLimite ? new Date(fechaLimite) : null,
    };

    let res;
    if (id) {
      res = await prisma.itemContenido.update({ where: { id }, data });
      // Las estadísticas de errores de una pregunta que cambió ya no sirven.
      const nuevas = new Map((datos ?? []).map((p) => [p.num, JSON.stringify([p.preg, p.opA, p.opB, p.opC, p.ok])]));
      const cambiadas = parseQuiz(previo?.datosJson).filter((p) => nuevas.get(p.num) !== JSON.stringify([p.preg, p.opA, p.opB, p.opC, p.ok])).map((p) => p.num);
      if (cambiadas.length) await prisma.respuestaQuiz.deleteMany({ where: { itemId: id, num: { in: cambiadas } } });
      // Archivos que el docente quitó o reemplazó: se borran del almacenamiento.
      const siguen = new Set<string | null | undefined>([data.urlVideo, ...adjuntos.map((a) => a.url)]);
      await borrarBlobs([previo?.urlVideo, ...parseAdjuntos(previo?.adjuntosJson).map((a) => a.url)].filter((u) => !siguen.has(u)));
    } else {
      const max = await prisma.itemContenido.aggregate({ where: { leccionId }, _max: { orden: true } });
      res = await prisma.itemContenido.create({
        data: { ...data, leccionId, moduloId: leccion.moduloId, orden: (max._max.orden ?? 0) + 1 },
      });
    }
    revalidar();
    return { id: res.id };
  });
}

// ======================= ELIMINAR (cascada en BD) =======================
export async function eliminar(entidad: Entidad, idRaw: number) {
  return ejecutar(async (usuario) => {
    const id = z.number().int().positive().parse(idRaw);
    await exigirGestion(usuario, await cursoDeEntidad(entidad, id));
    // ON DELETE CASCADE en PostgreSQL elimina lecciones, píldoras y progreso asociados.
    if (entidad === "modulo") await prisma.modulo.delete({ where: { id } });
    else if (entidad === "leccion") await prisma.leccion.delete({ where: { id } });
    else {
      const it = await prisma.itemContenido.findUniqueOrThrow({ where: { id }, select: { urlVideo: true, adjuntosJson: true, entregas: { select: { archivoUrl: true } } } });
      await prisma.itemContenido.delete({ where: { id } });
      await borrarBlobs([it.urlVideo, ...parseAdjuntos(it.adjuntosJson).map((a) => a.url), ...it.entregas.map((e) => e.archivoUrl)]);
    }
    revalidar();
    return { id };
  });
}

// ======================= REORDENAR ▲▼ =======================
export async function mover(entidad: Entidad, idRaw: number, direccion: -1 | 1) {
  return ejecutar(async (usuario) => {
    const id = z.number().int().positive().parse(idRaw);
    await exigirGestion(usuario, await cursoDeEntidad(entidad, id));
    await prisma.$transaction(async (tx) => {
      let hermanos: { id: number; orden: number }[];
      if (entidad === "modulo") {
        const m = await tx.modulo.findUniqueOrThrow({ where: { id } });
        hermanos = await tx.modulo.findMany({ where: { cursoId: m.cursoId }, select: { id: true, orden: true }, orderBy: [{ orden: "asc" }, { id: "asc" }] });
      } else if (entidad === "leccion") {
        const l = await tx.leccion.findUniqueOrThrow({ where: { id } });
        hermanos = await tx.leccion.findMany({ where: { moduloId: l.moduloId }, select: { id: true, orden: true }, orderBy: [{ orden: "asc" }, { id: "asc" }] });
      } else {
        const i = await tx.itemContenido.findUniqueOrThrow({ where: { id } });
        hermanos = await tx.itemContenido.findMany({ where: { leccionId: i.leccionId }, select: { id: true, orden: true }, orderBy: [{ orden: "asc" }, { id: "asc" }] });
      }
      const idx = hermanos.findIndex((h) => h.id === id);
      const destino = idx + direccion;
      if (idx < 0 || destino < 0 || destino >= hermanos.length) return;
      [hermanos[idx], hermanos[destino]] = [hermanos[destino], hermanos[idx]];
      // Renumera 1..n para mantener el correlativo limpio
      for (const [n, h] of hermanos.entries()) {
        if (entidad === "modulo") await tx.modulo.update({ where: { id: h.id }, data: { orden: n + 1 } });
        else if (entidad === "leccion") await tx.leccion.update({ where: { id: h.id }, data: { orden: n + 1 } });
        else await tx.itemContenido.update({ where: { id: h.id }, data: { orden: n + 1 } });
      }
    });
    revalidar();
    return { id };
  });
}
