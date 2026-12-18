/**
 * Sincroniza con la definición (prisma/modulos/*.ts) módulos que YA existen en la base,
 * sin borrar nada ni tocar el progreso de los estudiantes.
 *
 * Por cada lección (identificada por su título):
 *  - crea las píldoras que pide `crear` y todavía no están en la lección
 *    (videos: por URL; lecturas y actividades: por título sin el número);
 *  - renumera los títulos de las demás píldoras ("1.1 Lectura: X" → "1.2 Lectura: X") y su orden
 *    para que coincidan con la definición;
 *  - las píldoras que agregó el docente y no están en la definición quedan al final, en su orden.
 * Es seguro ejecutarlo varias veces.
 *
 * Además aplica las `ampliaciones` de los módulos que no están definidos completos (MOD-02):
 * agrega píldoras al final de lecciones existentes.
 */
import type { PrismaClient } from "@prisma/client";
import { MODULOS } from "./cargar";
import { cursoGCH } from "./cursos";
import { aplicarAmpliaciones, coincide, datosItem } from "./ampliar";
import type { ItemDef } from "./tipos";

export async function sincronizarContenido(
  prisma: PrismaClient,
  opciones: {
    codigos?: string[];
    crear?: (it: ItemDef) => boolean;
    /** Además reescribe el contenido (HTML, actividad, duración) de las píldoras que `crear` ya encontró en la base. */
    actualizar?: boolean;
    etiqueta?: string;
    log?: (m: string) => void;
  } = {},
) {
  const log = opciones.log ?? console.log;
  const crear = opciones.crear ?? ((it: ItemDef) => it.tipo === "Video");
  let creadas = 0, renombradas = 0, actualizadas = 0;
  const cursoId = await cursoGCH(prisma);
  for (const def of MODULOS) {
    if (opciones.codigos?.length && !opciones.codigos.includes(def.codigo)) continue;
    const tieneQueCrear = def.lecciones.some((l) => l.items.some(crear)) || def.ampliaciones?.some((a) => a.items.some(crear));
    if (!tieneQueCrear) continue;
    const modulo = await prisma.modulo.findUnique({ where: { cursoId_codigo: { cursoId, codigo: def.codigo } } });
    if (!modulo) { log(`  ${def.codigo}: no existe en la base (cárgalo primero con prod:modulos)`); continue; }

    // Módulos definidos sólo en parte (MOD-02): no se renumera, sólo se agrega al final.
    if (def.modo === "agregar") {
      const r = await aplicarAmpliaciones(prisma, modulo.id, def, crear, log, opciones.actualizar);
      creadas += r.creadas;
      actualizadas += r.actualizadas;
      continue;
    }

    for (const ldef of def.lecciones) {
      const nuevos = ldef.items.filter(crear);
      if (!nuevos.length) continue;
      const leccion = await prisma.leccion.findFirst({ where: { moduloId: modulo.id, title: ldef.title }, include: { items: { orderBy: { orden: "asc" } } } });
      if (!leccion) { log(`  ${def.codigo}: no encontré la lección "${ldef.title}", se omite`); continue; }

      await prisma.$transaction(async (tx) => {
        const actuales = [...leccion.items];
        // 1. Crear las píldoras que faltan.
        for (const it of nuevos) {
          if (actuales.some((a) => coincide(a, it))) continue;
          const nuevo = await tx.itemContenido.create({ data: { moduloId: modulo.id, leccionId: leccion.id, orden: 0, ...datosItem(it) } });
          actuales.push(nuevo);
          creadas++;
          log(`  ${def.codigo} · ${ldef.title}: + "${it.title}"`);
        }
        // 2. Emparejar cada píldora de la base con su definición y fijar título y orden.
        const usados = new Set<number>();
        const plan: { id: number; title: string; orden: number; antes: string; def?: ItemDef }[] = [];
        ldef.items.forEach((it, j) => {
          const match = actuales.find((a) => !usados.has(a.id) && coincide(a, it));
          if (match) { usados.add(match.id); plan.push({ id: match.id, title: it.title, orden: j + 1, antes: match.title, def: crear(it) ? it : undefined }); }
        });
        let extra = ldef.items.length;
        for (const a of actuales) if (!usados.has(a.id) && a.orden !== 0) plan.push({ id: a.id, title: a.title, orden: ++extra, antes: a.title });
        for (const pl of plan) {
          const contenido = opciones.actualizar && pl.def ? { contenidoHtml: pl.def.html ?? null, duracionMin: pl.def.duracion, ...(pl.def.tipo === "ActividadHTML" ? { urlVideo: pl.def.actividad ?? null } : {}) } : {};
          await tx.itemContenido.update({ where: { id: pl.id }, data: { title: pl.title, orden: pl.orden, ...contenido } });
          if (opciones.actualizar && pl.def) actualizadas++;
          if (pl.title !== pl.antes) renombradas++;
        }
      });
    }
  }
  log(`  ${opciones.etiqueta ?? "Píldoras"} agregadas: ${creadas} · títulos renumerados: ${renombradas}${opciones.actualizar ? ` · contenido actualizado: ${actualizadas}` : ""}`);
  return { creadas, renombradas, actualizadas };
}

/** Compatibilidad: `npm run prod:videos` sigue agregando sólo videos. */
export function sincronizarVideos(prisma: PrismaClient, opciones: { codigos?: string[]; log?: (m: string) => void } = {}) {
  return sincronizarContenido(prisma, { ...opciones, crear: (it) => it.tipo === "Video", etiqueta: "Píldoras de video" });
}
