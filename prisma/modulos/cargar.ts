/**
 * Carga los módulos definidos en prisma/modulos/*.ts en la base de datos.
 * Lo usan el seed (bases nuevas) y `npm run modulos` / `npm run prod:modulos` (bases existentes).
 *
 * Reglas de seguridad:
 *  - modo "completo": si el módulo ya existe y algún estudiante tiene progreso en él,
 *    NO se toca (salvo con `forzar`). Si no hay progreso, se reemplazan sus lecciones.
 *  - modo "agregar": sólo agrega lecciones nuevas (por título) y aplica parches puntuales;
 *    nunca borra contenido ni progreso.
 *  - El estado (Borrador/Publicado) de un módulo existente no se cambia, salvo con `publicar`.
 */
import type { EstadoModulo, PrismaClient } from "@prisma/client";
import { quizSchema } from "../../src/lib/quiz";
import type { LeccionDef, ModuloDef } from "./tipos";
import { MOD01 } from "./mod01";
import { MOD02 } from "./mod02-desafio";
import { SUBSISTEMAS } from "./subsistemas";
import { MOTIVACION } from "./motivacion";
import { cursoGCH } from "./cursos";
import { aplicarAmpliaciones, datosItem } from "./ampliar";
import { existsSync } from "node:fs";
import { join } from "node:path";

export const MODULOS: ModuloDef[] = [MOD01, MOD02, SUBSISTEMAS, MOTIVACION];

export interface OpcionesCarga {
  /** Estado de los módulos que se crean desde cero. */
  estadoNuevo?: EstadoModulo;
  /** Publica todos los módulos cargados (incluidos los existentes). */
  publicar?: boolean;
  /** Reemplaza módulos "completo" aunque tengan progreso de estudiantes (se pierde ese progreso). */
  forzar?: boolean;
  /** Códigos de módulos que no se deben tocar (p. ej. un módulo publicado que se revisará después). */
  excluir?: string[];
  log?: (msg: string) => void;
}

/** Revisa que cada cuestionario tenga el formato que espera la plataforma. */
export function validarModulos(modulos = MODULOS) {
  const errores: string[] = [];
  const publicDir = join(__dirname, "..", "..", "public");
  for (const m of modulos)
    for (const it of [...m.lecciones.flatMap((l) => l.items), ...(m.ampliaciones ?? []).flatMap((a) => a.items)]) {
        if (it.tipo === "ActividadHTML") {
          const r = quizSchema.safeParse(it.quiz ?? []);
          if (!r.success || (!it.quiz?.length && !it.actividad)) errores.push(`${m.codigo} · ${it.title}: necesita un cuestionario válido o una actividad interactiva`);
          if (it.actividad && !existsSync(join(publicDir, it.actividad))) errores.push(`${m.codigo} · ${it.title}: no existe public${it.actividad}`);
        }
        if (it.tipo === "Video" && !it.video) errores.push(`${m.codigo} · ${it.title}: video sin URL`);
        if (it.tipo === "Lectura" && !it.html) errores.push(`${m.codigo} · ${it.title}: lectura sin contenido`);
    }
  return errores;
}

async function crearLeccion(prisma: PrismaClient, moduloId: number, l: LeccionDef, orden: number) {
  const leccion = await prisma.leccion.create({
    data: { moduloId, subgrupo: l.subgrupo, title: l.title, objetivo: l.objetivo, orden },
  });
  for (const [j, it] of l.items.entries()) {
    await prisma.itemContenido.create({ data: { moduloId, leccionId: leccion.id, orden: j + 1, ...datosItem(it) } });
  }
  return leccion;
}

export async function cargarModulos(prisma: PrismaClient, opciones: OpcionesCarga = {}) {
  const log = opciones.log ?? console.log;
  const errores = validarModulos();
  if (errores.length) throw new Error("Contenido inválido:\n  " + errores.join("\n  "));

  const cursoId = await cursoGCH(prisma);
  const resumen: { codigo: string; accion: string }[] = [];
  for (const def of MODULOS) {
    const existente = await prisma.modulo.findUnique({ where: { cursoId_codigo: { cursoId, codigo: def.codigo } } });
    if (opciones.excluir?.includes(def.codigo)) {
      // Sólo se ajusta su posición en el curso, sin tocar contenido ni estado.
      if (existente && existente.orden !== def.orden) await prisma.modulo.update({ where: { id: existente.id }, data: { orden: def.orden } });
      resumen.push({ codigo: def.codigo, accion: "excluido (contenido sin cambios)" });
      continue;
    }
    const datosBase = {
      title: def.title,
      descripcion: def.descripcion,
      orden: def.orden,
      leccionesReqDesafio: def.leccionesReqDesafio,
      bloqueoSecuencial: true,
    };

    if (def.modo === "agregar" && existente) {
      // Sólo suma lo nuevo: no se cambia título ni se borra nada.
      await prisma.modulo.update({
        where: { id: existente.id },
        data: {
          orden: def.orden,
          leccionesReqDesafio: def.leccionesReqDesafio,
          ...(opciones.publicar ? { estado: "Publicado" as const } : {}),
        },
      });
      const lecciones = await prisma.leccion.findMany({ where: { moduloId: existente.id } });
      let maxOrden = Math.max(0, ...lecciones.map((l) => l.orden));
      let agregadas = 0;
      for (const l of def.lecciones) {
        if (lecciones.some((x) => x.title === l.title)) continue;
        await crearLeccion(prisma, existente.id, l, ++maxOrden);
        agregadas++;
      }
      let parches = 0;
      for (const pa of def.parches ?? []) {
        const items = await prisma.itemContenido.findMany({ where: { moduloId: existente.id, title: { startsWith: `${pa.prefijo} ` } } });
        for (const it of items) {
          await prisma.itemContenido.update({
            where: { id: it.id },
            data: { ...(pa.video ? { urlVideo: pa.video } : {}), ...(pa.title ? { title: pa.title } : {}) },
          });
          parches++;
        }
      }
      const { creadas: ampliadas } = await aplicarAmpliaciones(prisma, existente.id, def, undefined, log);
      resumen.push({ codigo: def.codigo, accion: `existente: +${agregadas} lección(es), +${ampliadas} píldora(s) nuevas, ${parches} píldora(s) actualizada(s)` });
      continue;
    }

    if (existente) {
      const progresos = await prisma.progresoEstudiante.count({ where: { moduloId: existente.id } });
      if (progresos > 0 && !opciones.forzar) {
        resumen.push({ codigo: def.codigo, accion: `SIN CAMBIOS: tiene ${progresos} registro(s) de progreso (usa --forzar para reemplazar)` });
        continue;
      }
      await prisma.leccion.deleteMany({ where: { moduloId: existente.id } }); // borra también sus píldoras (cascade)
      await prisma.modulo.update({
        where: { id: existente.id },
        data: { ...datosBase, ...(opciones.publicar ? { estado: "Publicado" as const } : {}) },
      });
      for (const [i, l] of def.lecciones.entries()) await crearLeccion(prisma, existente.id, l, i + 1);
      resumen.push({ codigo: def.codigo, accion: `reemplazado (${def.lecciones.length} lecciones, estado ${opciones.publicar ? "Publicado" : existente.estado})` });
      continue;
    }

    const estado: EstadoModulo = opciones.publicar ? "Publicado" : opciones.estadoNuevo ?? "Borrador";
    const creado = await prisma.modulo.create({ data: { cursoId, codigo: def.codigo, ...datosBase, estado } });
    for (const [i, l] of def.lecciones.entries()) await crearLeccion(prisma, creado.id, l, i + 1);
    resumen.push({ codigo: def.codigo, accion: `creado (${def.lecciones.length} lecciones, estado ${estado})` });
  }

  for (const r of resumen) log(`  ${r.codigo}: ${r.accion}`);
  return resumen;
}
