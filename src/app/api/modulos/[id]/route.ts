import { prisma } from "@/lib/prisma";
import { getModuloCurso } from "@/server/queries/curso";
import { accesoCurso, gestiona, puedeVer } from "@/server/services/permisos";
import { error, json, parseId, usuarioApi } from "@/server/http";

/** GET /api/modulos/:id: temario completo (lecciones → píldoras), sin respuestas de quizzes. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, res } = await usuarioApi();
  if (res) return res;
  const id = parseId((await params).id);
  if (!id) return error(400, "id inválido");
  const m = await prisma.modulo.findUnique({ where: { id }, select: { curso: { select: { id: true, estado: true } } } });
  if (!m) return error(404, "Módulo no encontrado");
  const acceso = await accesoCurso(user, m.curso.id);
  if (!puedeVer(acceso, m.curso.estado)) return error(403, "No tienes acceso a este curso");
  const modulo = await getModuloCurso(id, { incluirBorradores: gestiona(acceso) });
  return modulo ? json(modulo) : error(404, "Módulo no encontrado");
}
