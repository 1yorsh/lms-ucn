import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getModulos } from "@/server/queries/curso";
import { accesoCurso, gestiona, puedeVer } from "@/server/services/permisos";
import { error, json, usuarioApi } from "@/server/http";

/** GET /api/modulos?curso=<slug>: módulos publicados del curso (docentes del curso y admin reciben también borradores). */
export async function GET(req: NextRequest) {
  const { user, res } = await usuarioApi();
  if (res) return res;
  const slug = req.nextUrl.searchParams.get("curso");
  if (!slug) return error(400, "curso es obligatorio");
  const curso = await prisma.curso.findUnique({ where: { slug }, select: { id: true, estado: true } });
  if (!curso) return error(404, "Curso no encontrado");
  const acceso = await accesoCurso(user, curso.id);
  if (!puedeVer(acceso, curso.estado)) return error(403, "No tienes acceso a este curso");
  return json(await getModulos(curso.id, { incluirBorradores: gestiona(acceso) }));
}
