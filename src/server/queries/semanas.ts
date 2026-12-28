import "server-only";
import { prisma } from "@/lib/prisma";
import { calcularEstado, type ItemLite } from "@/lib/progress-engine";
import { parseEventos, parseRegistro, type EventoSemana, type TipoRegistro } from "@/lib/semanas";

export interface SemanaVista {
  id: number;
  numero: number;
  /** Lunes de la semana, "AAAA-MM-DD". */
  inicio: string;
  ciclo: string | null;
  tema: string;
  tareas: string[];
  leccionIds: number[];
  eventos: EventoSemana[];
}

export interface LeccionSemana {
  id: number;
  title: string;
  codigo: string;
  modulo: string;
  minutos: number;
  total: number;
  completados: number;
  bloqueada: boolean;
  href: string;
}

/** Semanas del curso en orden. */
export async function getSemanas(cursoId: number): Promise<SemanaVista[]> {
  const filas = await prisma.semanaCurso.findMany({ where: { cursoId }, orderBy: { numero: "asc" } });
  return filas.map((s) => ({
    id: s.id,
    numero: s.numero,
    inicio: s.inicio.toISOString().slice(0, 10),
    ciclo: s.ciclo,
    tema: s.tema,
    tareas: s.tareas,
    leccionIds: s.leccionIds,
    eventos: parseEventos(s.eventos),
  }));
}

/** ¿Hay calendario que mostrar a esta persona? Los docentes lo ven aunque esté oculto. */
export async function haySemanas(curso: { id: number; semanasVisibles: boolean }, gestor: boolean) {
  if (!curso.semanasVisibles && !gestor) return false;
  return (await prisma.semanaCurso.count({ where: { cursoId: curso.id } })) > 0;
}

/** Lecciones de una semana con el avance del usuario, en el orden en que se eligieron. */
export async function getLeccionesSemana(cursoId: number, usuarioId: string, leccionIds: number[], { incluirBorradores = false } = {}): Promise<LeccionSemana[]> {
  if (!leccionIds.length) return [];
  const modulos = await prisma.modulo.findMany({
    where: { cursoId, lecciones: { some: { id: { in: leccionIds } } }, ...(incluirBorradores ? {} : { estado: "Publicado" as const }) },
    include: {
      lecciones: { include: { items: { select: { id: true, leccionId: true, title: true, tipoContenido: true, duracionMin: true, orden: true, pideEntrega: true } } } },
      progresos: { where: { usuarioId }, select: { itemId: true, completado: true, puntajeActividad: true, fechaCompletado: true } },
    },
  });
  const porId = new Map<number, LeccionSemana>();
  for (const m of modulos) {
    const estado = calcularEstado(m, m.progresos.map((p) => ({ ...p, fechaCompletado: p.fechaCompletado?.toISOString() ?? null })));
    for (const l of estado.lecciones) {
      const abierta = (i: ItemLite) => !estado.bloqueos.get(i.id);
      // Los trabajos aplicados siempre están abiertos: no indican si la lección ya se puede empezar.
      const propias = l.items.some((i) => !i.pideEntrega) ? l.items.filter((i) => !i.pideEntrega) : l.items;
      const destino = propias.find((i) => abierta(i) && !estado.completados.has(i.id)) ?? l.items.find((i) => !estado.completados.has(i.id) && propias.some(abierta) && abierta(i)) ?? propias.find(abierta);
      const { total, completados } = estado.statsLeccion.get(l.id)!;
      porId.set(l.id, {
        id: l.id,
        title: l.title,
        codigo: m.codigo,
        modulo: m.title,
        minutos: l.items.reduce((s, i) => s + i.duracionMin, 0),
        total,
        completados,
        bloqueada: total > 0 && !destino,
        // Si la lección aún está bloqueada, el visor abre la primera píldora pendiente del módulo.
        href: `/curso?modulo=${m.id}${destino ? `&item=${destino.id}` : ""}`,
      });
    }
  }
  return leccionIds.flatMap((id) => porId.get(id) ?? []);
}

/** Editor del docente: semanas guardadas y las lecciones que se pueden elegir. */
export async function getCalendarioEditor(cursoId: number) {
  const [curso, semanas, modulos] = await Promise.all([
    prisma.curso.findUniqueOrThrow({ where: { id: cursoId }, select: { semanasVisibles: true } }),
    getSemanas(cursoId),
    prisma.modulo.findMany({
      where: { cursoId },
      orderBy: [{ orden: "asc" }, { id: "asc" }],
      select: { id: true, codigo: true, title: true, lecciones: { orderBy: [{ orden: "asc" }, { id: "asc" }], select: { id: true, title: true } } },
    }),
  ]);
  return { visible: curso.semanasVisibles, semanas, modulos };
}
export type CalendarioEditorDatos = Awaited<ReturnType<typeof getCalendarioEditor>>;

/** Lo que el estudiante ya escribió en una semana (campos vacíos si aún nada). */
export async function getRegistro(semanaId: number, usuarioId: string, tipo: TipoRegistro) {
  const r = await prisma.registroSemana.findUnique({ where: { semanaId_usuarioId_tipo: { semanaId, usuarioId, tipo } }, select: { datos: true } });
  return parseRegistro(tipo, r?.datos);
}

export interface RegistrosSemana {
  id: number;
  numero: number;
  tema: string;
  dudas: { id: number; nombre: string; datos: Record<string, string> }[];
  autoanalisis: { id: number; nombre: string; datos: Record<string, string> }[];
}

/** Dudas y autoanálisis del curso para el equipo docente, de la semana más nueva a la más antigua. */
export async function getRegistrosCurso(cursoId: number): Promise<RegistrosSemana[]> {
  const semanas = await prisma.semanaCurso.findMany({
    where: { cursoId, registros: { some: {} } },
    orderBy: { numero: "desc" },
    select: { id: true, numero: true, tema: true, registros: { orderBy: { updatedAt: "asc" }, select: { id: true, tipo: true, datos: true, usuario: { select: { nombre: true } } } } },
  });
  return semanas.map(({ registros, ...s }) => {
    const de = (tipo: TipoRegistro) => registros.filter((r) => r.tipo === tipo).map((r) => ({ id: r.id, nombre: r.usuario.nombre, datos: parseRegistro(tipo, r.datos) }));
    return { ...s, dudas: de("Duda"), autoanalisis: de("Autoanalisis") };
  });
}
