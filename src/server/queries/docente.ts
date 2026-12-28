import "server-only";
import { prisma } from "@/lib/prisma";
import { parseQuiz } from "@/lib/quiz";
import { notaChilena, parseAdjuntos, parseRubrica } from "@/lib/archivos";
import { claveOrden } from "@/lib/progress-engine";
import { pct } from "@/lib/utils";
import type { AnaliticaModulo, EstudianteAnalitica, ModuloConstructor, PreguntaConErrores } from "../types";

const UMBRAL_REZAGO = 30;

/** Analítica de un módulo (publicado o borrador) para la pestaña "Seguimiento Alumnos". */
export async function getAnaliticaModulo(moduloId: number): Promise<AnaliticaModulo | null> {
  const modulo = await prisma.modulo.findUnique({
    where: { id: moduloId },
    include: {
      lecciones: { include: { items: true } },
      progresos: {
        include: { usuario: { select: { id: true, nombre: true, correo: true, rol: true } } },
      },
    },
  });
  if (!modulo) return null;

  // Sólo cuentan los estudiantes inscritos en el curso: las pruebas de docentes y admin no ensucian métricas.
  const inscritos = new Set(
    (await prisma.inscripcion.findMany({ where: { cursoId: modulo.cursoId, rol: "ESTUDIANTE", usuario: { rol: "ESTUDIANTE" } }, select: { usuarioId: true } })).map(
      (i) => i.usuarioId,
    ),
  );

  const items = modulo.lecciones
    .flatMap((l) =>
      l.items.map((i) => ({
        id: i.id,
        title: i.title,
        tipoContenido: i.tipoContenido,
        duracionMin: i.duracionMin,
        clave: claveOrden(l.orden, i.orden),
        leccionTitle: l.title,
      })),
    )
    .sort((a, b) => a.clave - b.clave || a.id - b.id);
  const total = items.length;
  const quizIds = new Set(
    modulo.lecciones.flatMap((l) => l.items).filter((i) => i.tipoContenido === "ActividadHTML").map((i) => i.id),
  );

  // Agrupar progreso por estudiante inscrito
  const porUsuario = new Map<string, EstudianteAnalitica>();
  for (const p of modulo.progresos) {
    if (!inscritos.has(p.usuarioId)) continue;
    let e = porUsuario.get(p.usuarioId);
    if (!e) {
      e = { usuarioId: p.usuarioId, nombre: p.usuario.nombre, correo: p.usuario.correo, completados: 0, avance: 0, quizPromedio: null, ultimaActividad: null, progresos: [] };
      porUsuario.set(p.usuarioId, e);
    }
    e.progresos.push({
      itemId: p.itemId,
      completado: p.completado,
      puntajeActividad: p.puntajeActividad,
      fechaCompletado: p.fechaCompletado?.toISOString() ?? null,
      intentos: p.intentos,
    });
    const ultima = p.updatedAt.toISOString();
    if (!e.ultimaActividad || ultima > e.ultimaActividad) e.ultimaActividad = ultima;
  }

  // Preguntas con más errores (primer intento de cada estudiante inscrito).
  const respuestas = await prisma.respuestaQuiz.findMany({ where: { item: { moduloId }, usuarioId: { in: [...inscritos] } }, select: { itemId: true, num: true, opcion: true, correcta: true } });
  const errores = modulo.lecciones
    .flatMap((l) => l.items)
    .flatMap((i) =>
      parseQuiz(i.datosJson).flatMap((p): PreguntaConErrores[] => {
        const suyas = respuestas.filter((r) => r.itemId === i.id && r.num === p.num);
        const malas = suyas.filter((r) => !r.correcta).map((r) => r.opcion);
        if (!malas.length) return [];
        const texto = (o: string) => (o === "A" ? p.opA : o === "B" ? p.opB : p.opC);
        const comun = [...new Set(malas)].sort((a, b) => malas.filter((x) => x === b).length - malas.filter((x) => x === a).length)[0];
        return [{ itemId: i.id, num: p.num, pildora: i.title, preg: p.preg, correcta: texto(p.ok), confusion: texto(comun), fallos: malas.length, total: suyas.length }];
      }),
    )
    .sort((a, b) => b.fallos / b.total - a.fallos / a.total || b.total - a.total)
    .slice(0, 3);

  const notasQuiz: number[] = [];
  for (const e of porUsuario.values()) {
    e.completados = e.progresos.filter((p) => p.completado).length;
    e.avance = pct(e.completados, total);
    const notas = e.progresos
      .filter((p) => quizIds.has(p.itemId) && p.puntajeActividad !== null)
      .map((p) => p.puntajeActividad!);
    notasQuiz.push(...notas);
    e.quizPromedio = notas.length ? Math.round(notas.reduce((a, b) => a + b, 0) / notas.length) : null;
  }

  const estudiantes = [...porUsuario.values()].sort((a, b) => b.avance - a.avance || a.correo.localeCompare(b.correo));
  const activos = estudiantes.length;

  return {
    modulo: { id: modulo.id, codigo: modulo.codigo, title: modulo.title, orden: modulo.orden, estado: modulo.estado },
    items,
    estudiantes,
    errores,
    kpis: {
      activos,
      avancePromedio: activos ? Math.round(estudiantes.reduce((a, e) => a + e.avance, 0) / activos) : 0,
      quizPromedio: notasQuiz.length ? Math.round(notasQuiz.reduce((a, b) => a + b, 0) / notasQuiz.length) : null,
      rezagados: estudiantes.filter((e) => e.avance < UMBRAL_REZAGO).length,
    },
  };
}

/** Árbol completo para el Constructor de Módulos, con conteos de progreso para el modal de borrado. */
export async function getArbolConstructor(cursoId: number): Promise<ModuloConstructor[]> {
  const modulos = await prisma.modulo.findMany({
    where: { cursoId },
    orderBy: [{ orden: "asc" }, { id: "asc" }],
    include: {
      _count: { select: { progresos: true } },
      lecciones: {
        orderBy: [{ orden: "asc" }, { id: "asc" }],
        include: {
          _count: { select: { progresos: true } },
          items: { orderBy: [{ orden: "asc" }, { id: "asc" }], include: { _count: { select: { progresos: true, entregas: true } } } },
        },
      },
    },
  });

  return modulos.map((m) => ({
    id: m.id,
    codigo: m.codigo,
    title: m.title,
    orden: m.orden,
    estado: m.estado,
    descripcion: m.descripcion,
    bloqueoSecuencial: m.bloqueoSecuencial,
    leccionesReqDesafio: m.leccionesReqDesafio,
    progresos: m._count.progresos,
    lecciones: m.lecciones.map((l) => ({
      id: l.id,
      moduloId: l.moduloId,
      subgrupo: l.subgrupo,
      title: l.title,
      objetivo: l.objetivo,
      orden: l.orden,
      progresos: l._count.progresos,
      items: l.items.map((i) => ({
        id: i.id,
        leccionId: i.leccionId,
        title: i.title,
        tipoContenido: i.tipoContenido,
        duracionMin: i.duracionMin,
        orden: i.orden,
        urlVideo: i.urlVideo,
        contenidoHtml: i.contenidoHtml,
        preguntas: parseQuiz(i.datosJson),
        progresos: i._count.progresos,
        adjuntos: parseAdjuntos(i.adjuntosJson),
        pideEntrega: i.pideEntrega,
        rubrica: parseRubrica(i.rubricaJson),
        fechaLimite: i.fechaLimite?.toISOString() ?? null,
        entregas: i._count.entregas,
      })),
    })),
  }));
}

/**
 * Nota de la plataforma: mitad quizzes y desafíos finales, mitad trabajos aplicados.
 * `alDia` promedia sólo lo ya realizado; `final` cuenta lo pendiente como no hecho.
 */
export async function getNotasPlataforma(cursoId: number): Promise<NotasPlataforma> {
  const [items, inscritos] = await Promise.all([
    prisma.itemContenido.findMany({
      where: { modulo: { cursoId, estado: "Publicado" }, OR: [{ tipoContenido: "ActividadHTML" }, { pideEntrega: true }] },
      select: {
        id: true,
        pideEntrega: true,
        datosJson: true,
        progresos: { where: { puntajeActividad: { not: null } }, select: { usuarioId: true, puntajeActividad: true } },
        entregas: { where: { nota: { not: null } }, select: { usuarioId: true, integrantes: true, nota: true } },
      },
    }),
    prisma.inscripcion.findMany({ where: { cursoId, rol: "ESTUDIANTE", usuario: { rol: "ESTUDIANTE" } }, select: { usuario: { select: { id: true, nombre: true, correo: true } } } }),
  ]);
  const trabajos = items.filter((i) => i.pideEntrega);
  const quizzes = items.filter((i) => !i.pideEntrega && parseQuiz(i.datosJson).length > 0);
  const prom = (n: number[]) => n.reduce((a, b) => a + b, 0) / n.length;
  const redondear = (n: number) => Math.round(n * 10) / 10;

  const filas = inscritos.map(({ usuario: u }) => {
    const pq = quizzes.flatMap((q) => q.progresos.find((p) => p.usuarioId === u.id)?.puntajeActividad ?? []);
    const nt = trabajos.flatMap((t) => (t.entregas.find((e) => e.usuarioId === u.id) ?? t.entregas.find((e) => e.integrantes.includes(u.id)))?.nota ?? []);
    const quiz = pq.length ? notaChilena(prom(pq), 100) : null;
    const trabajo = nt.length ? redondear(prom(nt)) : null;
    const hechas = [quiz, trabajo].filter((n) => n !== null);
    const finales = [
      ...(quizzes.length ? [notaChilena(pq.reduce((a, b) => a + b, 0), quizzes.length * 100)] : []),
      ...(trabajos.length ? [(nt.reduce((a, b) => a + b, 0) + (trabajos.length - nt.length)) / trabajos.length] : []),
    ];
    return {
      usuarioId: u.id, nombre: u.nombre, correo: u.correo,
      quiz, quizzesHechos: pq.length, trabajo, trabajosCorregidos: nt.length,
      alDia: hechas.length ? redondear(prom(hechas)) : null,
      final: finales.length ? redondear(prom(finales)) : null,
    };
  });
  return { quizzes: quizzes.length, trabajos: trabajos.length, filas: filas.sort((a, b) => a.nombre.localeCompare(b.nombre, "es")) };
}
export interface NotasPlataforma {
  quizzes: number;
  trabajos: number;
  filas: {
    usuarioId: string; nombre: string; correo: string;
    quiz: number | null; quizzesHechos: number;
    trabajo: number | null; trabajosCorregidos: number;
    alDia: number | null; final: number | null;
  }[];
}
