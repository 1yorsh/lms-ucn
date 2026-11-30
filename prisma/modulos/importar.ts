import { Prisma, type PrismaClient } from "@prisma/client";
import { quizSchema } from "../../src/lib/quiz";
import { ITEMS_EXTRA, MODULOS, ORDEN_CURSO } from "./index";
import { VIDEO_PENDIENTE, type ItemDef, type ModuloDef } from "./tipos";

export interface OpcionesImportar {
  /** Reemplaza un módulo aunque ya tenga avance de estudiantes (se pierde ese avance). */
  forzar?: boolean;
  /** Deja los módulos nuevos como Borrador en vez de Publicado. */
  borrador?: boolean;
  log?: (msg: string) => void;
}

/** Falla antes de escribir nada si algún cuestionario no cumple el formato del motor de quizzes. */
export function validarDefiniciones() {
  const errores: string[] = [];
  const revisar = (codigo: string, it: ItemDef) => {
    if (it.tipo !== "ActividadHTML") return;
    const r = quizSchema.safeParse(it.quiz);
    if (!r.success) errores.push(`${codigo} · ${it.title}: ${r.error.issues[0]?.message}`);
    const nums = it.quiz.map((q) => q.num);
    if (nums.some((n, i) => n !== i + 1)) errores.push(`${codigo} · ${it.title}: preguntas mal numeradas (${nums.join(",")})`);
  };
  for (const m of MODULOS) for (const l of m.lecciones) for (const it of l.items) revisar(m.codigo, it);
  for (const e of ITEMS_EXTRA) revisar(e.codigoModulo, e.item);
  if (errores.length) throw new Error("Contenido inválido:\n  " + errores.join("\n  "));
}

const datosItem = (it: ItemDef) => ({
  title: it.title,
  tipoContenido: it.tipo,
  duracionMin: it.duracion,
  urlVideo: it.tipo === "Video" ? (it.urlVideo ?? VIDEO_PENDIENTE) : null,
  contenidoHtml: it.html ?? null,
  datosJson: it.tipo === "ActividadHTML" ? (it.quiz as unknown as Prisma.InputJsonValue) : Prisma.DbNull,
});

async function crearContenido(tx: Prisma.TransactionClient, moduloId: number, def: ModuloDef) {
  for (const [i, l] of def.lecciones.entries()) {
    const leccion = await tx.leccion.create({
      data: { moduloId, subgrupo: l.subgrupo, title: l.title, objetivo: l.objetivo, orden: i + 1 },
    });
    for (const [j, it] of l.items.entries()) {
      await tx.itemContenido.create({ data: { moduloId, leccionId: leccion.id, orden: j + 1, ...datosItem(it) } });
    }
  }
}

export async function importarModulos(prisma: PrismaClient, opts: OpcionesImportar = {}) {
  const log = opts.log ?? console.log;
  validarDefiniciones();

  for (const def of MODULOS) {
    const existente = await prisma.modulo.findUnique({ where: { codigo: def.codigo } });
    if (existente) {
      const avance = await prisma.progresoEstudiante.count({ where: { moduloId: existente.id } });
      if (avance > 0 && !opts.forzar) {
        log(`• ${def.codigo} ya tiene avance de ${avance} registros: no se modifica (usa --forzar para reemplazarlo).`);
        continue;
      }
    }
    await prisma.$transaction(
      async (tx) => {
        const datos = {
          title: def.title,
          descripcion: def.descripcion,
          orden: ORDEN_CURSO[def.codigo] ?? def.orden,
          estado: opts.borrador ? ("Borrador" as const) : ("Publicado" as const),
          bloqueoSecuencial: true,
          leccionesReqDesafio: def.leccionesReqDesafio,
        };
        const modulo = existente
          ? await tx.modulo.update({ where: { id: existente.id }, data: datos })
          : await tx.modulo.create({ data: { codigo: def.codigo, ...datos } });
        if (existente) await tx.leccion.deleteMany({ where: { moduloId: modulo.id } }); // los ítems caen en cascada
        await crearContenido(tx, modulo.id, def);
      },
      { timeout: 60_000 },
    );
    const items = def.lecciones.reduce((n, l) => n + l.items.length, 0);
    log(`✓ ${def.codigo} ${existente ? "reemplazado" : "creado"}: ${def.title} (${def.lecciones.length} lecciones, ${items} ítems)`);
  }

  for (const extra of ITEMS_EXTRA) {
    const modulo = await prisma.modulo.findUnique({
      where: { codigo: extra.codigoModulo },
      include: { lecciones: { orderBy: { orden: "desc" }, take: 1, include: { items: true } } },
    });
    const final = modulo?.lecciones[0];
    if (!modulo || !final) {
      log(`• ${extra.codigoModulo} no existe: se omite "${extra.item.title}".`);
      continue;
    }
    if (final.items.some((i) => i.title === extra.item.title)) {
      log(`• ${extra.codigoModulo} ya tiene "${extra.item.title}".`);
      continue;
    }
    const orden = Math.max(0, ...final.items.map((i) => i.orden)) + 1;
    await prisma.itemContenido.create({ data: { moduloId: modulo.id, leccionId: final.id, orden, ...datosItem(extra.item) } });
    log(`✓ ${extra.codigoModulo}: agregado "${extra.item.title}" al desafío final.`);
  }

  for (const [codigo, orden] of Object.entries(ORDEN_CURSO)) {
    await prisma.modulo.updateMany({ where: { codigo }, data: { orden } });
  }
}
