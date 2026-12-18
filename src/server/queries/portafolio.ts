import "server-only";
import { prisma } from "@/lib/prisma";
import type { CursoCatalogo, RelacionCurso } from "@/lib/catalogo";

/**
 * Cursos que ve cada rol tras el login:
 *   ADMIN      → todos (también borradores), y puede entrar a todos.
 *   DOCENTE    → los que imparte (cualquier estado) + los que tenga inscritos + la oferta visible.
 *   ESTUDIANTE → los inscritos (no borradores) + la oferta visible (Abierto / Próximamente) sin acceso.
 */
export async function getPortafolio(usuario: { id: string; rol: string }): Promise<CursoCatalogo[]> {
  const cursos = await prisma.curso.findMany({
    orderBy: [{ semestre: "asc" }, { titulo: "asc" }],
    include: {
      inscripciones: {
        where: { OR: [{ rol: "DOCENTE" }, { usuarioId: usuario.id }] },
        select: { usuarioId: true, rol: true, usuario: { select: { nombre: true, rol: true } } },
      },
    },
  });

  const admin = usuario.rol === "ADMIN";
  const lista: CursoCatalogo[] = [];
  for (const c of cursos) {
    const mia = c.inscripciones.find((i) => i.usuarioId === usuario.id);
    let relacion: RelacionCurso;
    if (admin) relacion = "admin";
    else if (mia?.rol === "DOCENTE" && usuario.rol === "DOCENTE") relacion = "docente";
    else if (mia) relacion = "estudiante";
    else relacion = "oferta";

    if (c.estado === "Borrador" && (relacion === "estudiante" || relacion === "oferta")) continue;

    lista.push({
      id: c.id,
      slug: c.slug,
      titulo: c.titulo,
      descripcion: c.descripcion ?? "",
      semestre: c.semestre,
      tipo: c.tipo,
      estado: c.estado,
      tema: c.tema,
      habilidades: c.habilidades,
      docentes: c.inscripciones.filter((i) => i.rol === "DOCENTE" && i.usuario.rol !== "ESTUDIANTE").map((i) => i.usuario.nombre),
      relacion,
      introConVideo: !!c.introVideoUrl,
      puedeEntrar: relacion === "admin" || relacion === "docente" || (relacion === "estudiante" && c.estado === "Abierto"),
    });
  }
  return lista;
}
