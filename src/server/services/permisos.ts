import "server-only";
import type { EstadoCurso } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { NoAutorizado } from "@/lib/auth-guards";

/**
 * Jerarquía de permisos por curso:
 *   ADMIN      → todos los cursos (crea cursos, asigna docentes, inscribe estudiantes).
 *   DOCENTE    → sólo los cursos donde está asignado (contenido, seguimiento y estudiantes).
 *   ESTUDIANTE → sólo los cursos donde está inscrito y que estén Abiertos.
 */
export type AccesoCurso = "ADMIN" | "DOCENTE" | "ESTUDIANTE";
type UsuarioSesion = { id: string; rol: string };

export async function accesoCurso(usuario: UsuarioSesion, cursoId: number): Promise<AccesoCurso | null> {
  if (usuario.rol === "ADMIN") return "ADMIN";
  const ins = await prisma.inscripcion.findUnique({
    where: { usuarioId_cursoId: { usuarioId: usuario.id, cursoId } },
    select: { rol: true },
  });
  // Un docente "degradado" a estudiante pierde la gestión aunque conserve la fila.
  if (ins?.rol === "DOCENTE" && usuario.rol !== "DOCENTE") return "ESTUDIANTE";
  return ins?.rol ?? null;
}

export const gestiona = (a: AccesoCurso | null): a is "ADMIN" | "DOCENTE" => a === "ADMIN" || a === "DOCENTE";

/** ¿Puede abrir el contenido del curso? Los gestores siempre; el estudiante sólo si está Abierto. */
export const puedeVer = (a: AccesoCurso | null, estado: EstadoCurso) => gestiona(a) || (a === "ESTUDIANTE" && estado === "Abierto");

/** Para Server Actions y API: lanza NoAutorizado si no es admin ni docente del curso. */
export async function exigirGestion(usuario: UsuarioSesion, cursoId: number) {
  const a = await accesoCurso(usuario, cursoId);
  if (!gestiona(a)) throw new NoAutorizado("Sólo el docente del curso o un administrador puede hacer esto.");
  return a;
}

export async function cursoDeModulo(moduloId: number) {
  return (await prisma.modulo.findUniqueOrThrow({ where: { id: moduloId }, select: { cursoId: true } })).cursoId;
}
export async function cursoDeLeccion(leccionId: number) {
  return (await prisma.leccion.findUniqueOrThrow({ where: { id: leccionId }, select: { modulo: { select: { cursoId: true } } } })).modulo.cursoId;
}
export async function cursoDeItem(itemId: number) {
  return (await prisma.itemContenido.findUniqueOrThrow({ where: { id: itemId }, select: { modulo: { select: { cursoId: true } } } })).modulo.cursoId;
}

/** Cursos que el usuario gestiona (todos para ADMIN). */
export async function cursosGestionados(usuario: UsuarioSesion) {
  return prisma.curso.findMany({
    where: usuario.rol === "ADMIN" ? undefined : usuario.rol === "DOCENTE" ? { inscripciones: { some: { usuarioId: usuario.id, rol: "DOCENTE" } } } : { id: -1 },
    orderBy: [{ semestre: "asc" }, { titulo: "asc" }],
    select: { id: true, slug: true, titulo: true, estado: true, semestre: true },
  });
}
