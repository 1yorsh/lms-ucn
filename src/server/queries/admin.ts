import "server-only";
import { prisma } from "@/lib/prisma";

export interface PersonaInscrita {
  inscripcionId: number;
  usuarioId: string;
  nombre: string;
  correo: string;
  rolGlobal: "ESTUDIANTE" | "DOCENTE" | "ADMIN";
  ultimoAcceso: string | null;
  desde: string;
}

export async function getCursosAdmin() {
  const cursos = await prisma.curso.findMany({
    orderBy: [{ semestre: "asc" }, { titulo: "asc" }],
    include: {
      _count: { select: { modulos: true } },
      inscripciones: { select: { rol: true, usuario: { select: { nombre: true } } } },
    },
  });
  return cursos.map((c) => ({
    id: c.id,
    slug: c.slug,
    titulo: c.titulo,
    semestre: c.semestre,
    tipo: c.tipo,
    estado: c.estado,
    modulos: c._count.modulos,
    docentes: c.inscripciones.filter((i) => i.rol === "DOCENTE").map((i) => i.usuario.nombre),
    estudiantes: c.inscripciones.filter((i) => i.rol === "ESTUDIANTE").length,
  }));
}

export async function getCurso(id: number) {
  return prisma.curso.findUnique({ where: { id }, include: { _count: { select: { modulos: true } } } });
}

/** Docentes y estudiantes de un curso. */
export async function getInscritos(cursoId: number) {
  const filas = await prisma.inscripcion.findMany({
    where: { cursoId },
    orderBy: { usuario: { nombre: "asc" } },
    include: { usuario: { select: { id: true, nombre: true, correo: true, rol: true, ultimoAcceso: true } } },
  });
  const mapa = (rol: "DOCENTE" | "ESTUDIANTE"): PersonaInscrita[] =>
    filas
      .filter((f) => f.rol === rol)
      .map((f) => ({
        inscripcionId: f.id,
        usuarioId: f.usuario.id,
        nombre: f.usuario.nombre,
        correo: f.usuario.correo,
        rolGlobal: f.usuario.rol,
        ultimoAcceso: f.usuario.ultimoAcceso?.toISOString() ?? null,
        desde: f.createdAt.toISOString(),
      }));
  return { docentes: mapa("DOCENTE"), estudiantes: mapa("ESTUDIANTE") };
}

export async function getUsuarios() {
  const usuarios = await prisma.usuario.findMany({
    orderBy: [{ rol: "desc" }, { nombre: "asc" }],
    include: { inscripciones: { select: { rol: true, curso: { select: { titulo: true } } } } },
  });
  return usuarios.map((u) => ({
    id: u.id,
    nombre: u.nombre,
    correo: u.correo,
    rol: u.rol,
    conPassword: !!u.passwordHash,
    ultimoAcceso: u.ultimoAcceso?.toISOString() ?? null,
    cursos: u.inscripciones.map((i) => ({ titulo: i.curso.titulo, rol: i.rol })),
  }));
}
export type UsuarioAdmin = Awaited<ReturnType<typeof getUsuarios>>[number];
export type CursoAdmin = Awaited<ReturnType<typeof getCursosAdmin>>[number];
