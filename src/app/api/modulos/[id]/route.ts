import { getModuloCurso } from "@/server/queries/curso";
import { error, json, parseId, usuarioApi } from "@/server/http";

/** GET /api/modulos/:id: temario completo (lecciones → píldoras), sin respuestas de quizzes. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, res } = await usuarioApi();
  if (res) return res;
  const id = parseId((await params).id);
  if (!id) return error(400, "id inválido");
  const modulo = await getModuloCurso(id, { incluirBorradores: user.rol === "DOCENTE" });
  return modulo ? json(modulo) : error(404, "Módulo no encontrado");
}
