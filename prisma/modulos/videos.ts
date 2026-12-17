/**
 * Agrega a módulos que YA existen las píldoras de Video definidas en prisma/modulos/*.ts,
 * sin borrar nada ni tocar el progreso de los estudiantes.
 *
 * Por cada lección (identificada por su título):
 *  - crea las píldoras Video cuya URL todavía no está en la lección;
 *  - renumera los títulos de las demás píldoras ("1.1 Lectura: X" → "1.2 Lectura: X") y su orden
 *    para que coincidan con la definición;
 *  - las píldoras que agregó el docente y no están en la definición quedan al final, en su orden.
 * Es seguro ejecutarlo varias veces.
 */
import type { PrismaClient } from "@prisma/client";
import { MODULOS } from "./cargar";
import { cursoGCH } from "./cursos";

const sinPrefijo = (t: string) => t.replace(/^\d+\.\d+\s+/, "").trim();

export async function sincronizarVideos(prisma: PrismaClient, opciones: { codigos?: string[]; log?: (m: string) => void } = {}) {
  const log = opciones.log ?? console.log;
  let creadas = 0, renombradas = 0;
  const cursoId = await cursoGCH(prisma);
  for (const def of MODULOS) {
    if (opciones.codigos?.length && !opciones.codigos.includes(def.codigo)) continue;
    if (!def.lecciones.some((l) => l.items.some((i) => i.tipo === "Video"))) continue;
    const modulo = await prisma.modulo.findUnique({ where: { cursoId_codigo: { cursoId, codigo: def.codigo } } });
    if (!modulo) { log(`  ${def.codigo}: no existe en la base (cárgalo primero con prod:modulos)`); continue; }

    for (const ldef of def.lecciones) {
      const videos = ldef.items.filter((i) => i.tipo === "Video");
      if (!videos.length) continue;
      const leccion = await prisma.leccion.findFirst({ where: { moduloId: modulo.id, title: ldef.title }, include: { items: { orderBy: { orden: "asc" } } } });
      if (!leccion) { log(`  ${def.codigo}: no encontré la lección "${ldef.title}", se omite`); continue; }

      await prisma.$transaction(async (tx) => {
        const actuales = [...leccion.items];
        // 1. Crear los videos que faltan.
        for (const v of videos) {
          if (actuales.some((i) => i.tipoContenido === "Video" && i.urlVideo === v.video)) continue;
          const nuevo = await tx.itemContenido.create({
            data: { moduloId: modulo.id, leccionId: leccion.id, title: v.title, tipoContenido: "Video", duracionMin: v.duracion, orden: 0, urlVideo: v.video! },
          });
          actuales.push(nuevo);
          creadas++;
          log(`  ${def.codigo} · ${ldef.title}: + "${v.title}"`);
        }
        // 2. Emparejar cada píldora de la base con su definición y fijar título y orden.
        const usados = new Set<number>();
        const plan: { id: number; title: string; orden: number; antes: string }[] = [];
        ldef.items.forEach((it, j) => {
          const match = actuales.find((a) => !usados.has(a.id) && a.tipoContenido === it.tipo &&
            (it.tipo === "Video" ? a.urlVideo === it.video || sinPrefijo(a.title) === sinPrefijo(it.title) : sinPrefijo(a.title) === sinPrefijo(it.title)));
          if (match) { usados.add(match.id); plan.push({ id: match.id, title: it.title, orden: j + 1, antes: match.title }); }
        });
        let extra = ldef.items.length;
        for (const a of actuales) if (!usados.has(a.id) && a.orden !== 0) plan.push({ id: a.id, title: a.title, orden: ++extra, antes: a.title });
        for (const pl of plan) {
          await tx.itemContenido.update({ where: { id: pl.id }, data: { title: pl.title, orden: pl.orden } });
          if (pl.title !== pl.antes) renombradas++;
        }
      });
    }
  }
  log(`  Videos agregados: ${creadas} · títulos renumerados: ${renombradas}`);
  return { creadas, renombradas };
}
