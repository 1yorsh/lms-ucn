import "server-only";
import { prisma } from "@/lib/prisma";

/** Estudiantes inscritos en el curso, salvo uno (quien entrega). */
export async function estudiantesDelCurso(cursoId: number, salvo: string) {
  const filas = await prisma.inscripcion.findMany({
    where: { cursoId, rol: "ESTUDIANTE", usuarioId: { not: salvo }, usuario: { rol: "ESTUDIANTE" } },
    select: { usuario: { select: { id: true, nombre: true, correo: true } } },
    orderBy: { usuario: { nombre: "asc" } },
  });
  return filas.map((f) => f.usuario);
}

/**
 * Compañeros elegidos para una entrega. Cada persona participa en una sola entrega por trabajo:
 * así la nota nunca es ambigua. Lanza un Error legible si hay un conflicto.
 */
export async function validarEquipo(itemId: number, cursoId: number, autorId: string, elegidos: string[]) {
  const ids = [...new Set(elegidos)];
  const equipo = (await estudiantesDelCurso(cursoId, autorId)).filter((c) => ids.includes(c.id));
  if (equipo.length !== ids.length) throw new Error("Uno de tus compañeros ya no está inscrito en el curso. Recarga la página.");
  const otra = await prisma.entrega.findFirst({
    where: { itemId, usuarioId: { not: autorId }, OR: [{ usuarioId: { in: ids } }, { integrantes: { hasSome: [autorId, ...ids] } }] },
    select: { usuarioId: true, integrantes: true, usuario: { select: { nombre: true } } },
  });
  if (otra?.integrantes.includes(autorId)) throw new Error(`${otra.usuario.nombre} ya entregó este trabajo por tu equipo.`);
  if (otra) {
    const quien = equipo.find((c) => c.id === otra.usuarioId || otra.integrantes.includes(c.id));
    throw new Error(`${quien?.nombre ?? "Un compañero"} ya está en otra entrega de este trabajo.`);
  }
  return equipo;
}
