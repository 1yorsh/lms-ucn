import "server-only";
import { prisma } from "@/lib/prisma";
import { sanitizarHtml } from "@/lib/sanitize";
import { parseCapitulos, type IntroCursoVista, type ModuloRuta } from "@/lib/intro";

/**
 * Todo lo que necesita la portada de introducción: datos del curso, video, mensaje,
 * ruta de módulos publicados con el avance del usuario y el equipo docente.
 * `incluirBorradores` muestra también los módulos en borrador (vista previa del docente).
 */
export async function getIntroCurso(
  cursoId: number,
  usuarioId: string,
  { incluirBorradores = false } = {},
): Promise<IntroCursoVista | null> {
  const curso = await prisma.curso.findUnique({
    where: { id: cursoId },
    include: {
      inscripciones: {
        where: { rol: "DOCENTE", usuario: { rol: { not: "ESTUDIANTE" } } },
        orderBy: { createdAt: "asc" },
        select: { usuario: { select: { nombre: true, correo: true, avatarUrl: true } } },
      },
      modulos: {
        where: incluirBorradores ? {} : { estado: "Publicado" },
        orderBy: [{ orden: "asc" }, { id: "asc" }],
        select: {
          id: true,
          codigo: true,
          title: true,
          descripcion: true,
          orden: true,
          leccionesReqDesafio: true,
          _count: { select: { lecciones: true } },
          items: { select: { id: true, tipoContenido: true, duracionMin: true } },
        },
      },
    },
  });
  if (!curso) return null;

  const idsModulos = curso.modulos.map((m) => m.id);
  const [completados, vista, estudiantes] = await Promise.all([
    prisma.progresoEstudiante.groupBy({
      by: ["moduloId"],
      where: { usuarioId, completado: true, moduloId: { in: idsModulos } },
      _count: { _all: true },
    }),
    prisma.introVista.findUnique({ where: { usuarioId_cursoId: { usuarioId, cursoId } } }),
    prisma.inscripcion.count({ where: { cursoId, rol: "ESTUDIANTE" } }),
  ]);
  const hechos = new Map(completados.map((c) => [c.moduloId, c._count._all]));

  const ruta: ModuloRuta[] = curso.modulos.map((m) => ({
    id: m.id,
    codigo: m.codigo,
    title: m.title,
    descripcion: m.descripcion,
    orden: m.orden,
    lecciones: m._count.lecciones,
    items: m.items.length,
    minutos: m.items.reduce((s, i) => s + i.duracionMin, 0),
    videos: m.items.filter((i) => i.tipoContenido === "Video").length,
    actividades: m.items.filter((i) => i.tipoContenido === "ActividadHTML").length,
    completados: hechos.get(m.id) ?? 0,
    tieneDesafio: m.leccionesReqDesafio > 0,
  }));

  const sum = (f: (m: ModuloRuta) => number) => ruta.reduce((s, m) => s + f(m), 0);
  const continuar = ruta.find((m) => m.items > 0 && m.completados < m.items) ?? ruta[0];

  return {
    curso: {
      id: curso.id,
      slug: curso.slug,
      titulo: curso.titulo,
      descripcion: curso.descripcion ?? "",
      semestre: curso.semestre,
      tipo: curso.tipo,
      tema: curso.tema,
      habilidades: curso.habilidades,
      estado: curso.estado,
    },
    intro: {
      titulo: curso.introTitulo,
      videoUrl: curso.introVideoUrl,
      portadaUrl: curso.introPortadaUrl,
      duracionSeg: curso.introDuracionSeg,
      mensajeHtml: sanitizarHtml(curso.introMensajeHtml),
      aprendizajes: curso.introAprendizajes,
      capitulos: parseCapitulos(curso.introCapitulos),
      obligatoria: curso.introObligatoria,
    },
    docentes: curso.inscripciones.map((i) => i.usuario),
    ruta,
    totales: {
      modulos: ruta.length,
      lecciones: sum((m) => m.lecciones),
      minutos: sum((m) => m.minutos),
      items: sum((m) => m.items),
      completados: sum((m) => m.completados),
      estudiantes,
    },
    continuarModuloId: continuar?.id ?? null,
    vista: { avanceVideo: vista?.avanceVideo ?? 0, videoCompleto: !!vista?.videoCompleto, primeraVez: !vista },
  };
}

/** ¿El estudiante ya pasó por la introducción? (para mandarlo ahí la primera vez). */
export async function vioIntro(usuarioId: string, cursoId: number) {
  return !!(await prisma.introVista.findUnique({ where: { usuarioId_cursoId: { usuarioId, cursoId } }, select: { id: true } }));
}

/** Datos del editor del docente: lo guardado + cuántos estudiantes la abrieron y vieron el video. */
export async function getIntroEditor(cursoId: number) {
  const curso = await prisma.curso.findUniqueOrThrow({ where: { id: cursoId } });
  const [inscritos, vistas, completas, avance] = await Promise.all([
    prisma.inscripcion.count({ where: { cursoId, rol: "ESTUDIANTE" } }),
    prisma.introVista.count({ where: { cursoId, usuario: { inscripciones: { some: { cursoId, rol: "ESTUDIANTE" } } } } }),
    prisma.introVista.count({ where: { cursoId, videoCompleto: { not: null }, usuario: { inscripciones: { some: { cursoId, rol: "ESTUDIANTE" } } } } }),
    prisma.introVista.aggregate({ where: { cursoId, usuario: { inscripciones: { some: { cursoId, rol: "ESTUDIANTE" } } } }, _avg: { avanceVideo: true } }),
  ]);
  return {
    valores: {
      cursoId: curso.id,
      titulo: curso.introTitulo ?? "",
      videoUrl: curso.introVideoUrl ?? "",
      portadaUrl: curso.introPortadaUrl ?? "",
      duracionSeg: curso.introDuracionSeg,
      mensajeHtml: curso.introMensajeHtml ?? "",
      aprendizajes: curso.introAprendizajes,
      capitulos: parseCapitulos(curso.introCapitulos),
      obligatoria: curso.introObligatoria,
    },
    stats: { inscritos, vistas, completas, avancePromedio: Math.round(avance._avg.avanceVideo ?? 0) },
  };
}
export type IntroEditorDatos = Awaited<ReturnType<typeof getIntroEditor>>;
