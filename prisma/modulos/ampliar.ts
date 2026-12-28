/**
 * Utilidades compartidas para agregar píldoras a lecciones que ya existen en la base
 * (usadas por cargar.ts y videos.ts).
 */
import type { Prisma, PrismaClient } from "@prisma/client";
import type { ItemDef, ModuloDef } from "./tipos";

export const sinPrefijo = (t: string) => t.replace(/^\d+\.\d+\s+/, "").trim();

export const datosItem = (it: ItemDef) => ({
  title: it.title,
  tipoContenido: it.tipo,
  duracionMin: it.duracion,
  urlVideo: it.tipo === "Video" ? it.video! : it.tipo === "ActividadHTML" ? it.actividad ?? null : null,
  contenidoHtml: it.html ?? null,
  datosJson: it.tipo === "ActividadHTML" ? ((it.quiz ?? []) as Prisma.InputJsonValue) : undefined,
  ...(it.entrega ? { pideEntrega: true, rubricaJson: it.entrega.rubrica as Prisma.InputJsonValue, fechaLimite: new Date(it.entrega.fechaLimite) } : {}),
});

/** ¿La píldora de la base corresponde a esta definición? */
export const coincide = (a: { tipoContenido: string; urlVideo: string | null; title: string }, it: ItemDef) =>
  a.tipoContenido === it.tipo &&
  ((it.tipo === "Video" && a.urlVideo === it.video) || sinPrefijo(a.title) === sinPrefijo(it.title));

/**
 * Agrega al final de lecciones existentes las píldoras de `def.ampliaciones` que falten.
 * El número de cada píldora ("3.6") se calcula según la lección y su posición.
 */
export async function aplicarAmpliaciones(
  prisma: PrismaClient,
  moduloId: number,
  def: ModuloDef,
  crear: (it: ItemDef) => boolean = () => true,
  log: (m: string) => void = console.log,
  actualizar = false,
) {
  let creadas = 0, actualizadas = 0;
  for (const amp of def.ampliaciones ?? []) {
    const leccion = await prisma.leccion.findFirst({ where: { moduloId, title: amp.leccion }, include: { items: { orderBy: { orden: "asc" } } } });
    if (!leccion) { log(`  ${def.codigo}: no encontré la lección "${amp.leccion}", se omite`); continue; }
    const num = leccion.items.map((i) => i.title.match(/^(\d+)\.\d+\s/)?.[1]).find(Boolean) ?? String(leccion.orden);
    let orden = Math.max(0, ...leccion.items.map((i) => i.orden));
    let pos = leccion.items.length;
    for (const it of amp.items.filter(crear)) {
      const existente = leccion.items.find((a) => coincide(a, it) || (it.actividad && a.urlVideo === it.actividad));
      if (existente) {
        // Sólo se reescriben las píldoras creadas por la ampliación (mismo título), nunca una del docente.
        if (actualizar && coincide(existente, it)) {
          await prisma.itemContenido.update({
            where: { id: existente.id },
            data: { contenidoHtml: it.html ?? null, duracionMin: it.duracion, ...(it.tipo === "ActividadHTML" ? { urlVideo: it.actividad ?? null } : {}) },
          });
          actualizadas++;
        }
        continue;
      }
      const title = `${num}.${++pos} ${sinPrefijo(it.title)}`;
      await prisma.itemContenido.create({ data: { moduloId, leccionId: leccion.id, ...datosItem(it), title, orden: ++orden } });
      creadas++;
      log(`  ${def.codigo} · ${amp.leccion}: + "${title}"`);
    }
  }
  return { creadas, actualizadas };
}

