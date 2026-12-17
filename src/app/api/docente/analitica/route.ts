import { NextRequest } from "next/server";
import { getAnaliticaModulo } from "@/server/queries/docente";
import { accesoCurso, cursoDeModulo, gestiona } from "@/server/services/permisos";
import { error, json, parseId, usuarioApi } from "@/server/http";

/** GET /api/docente/analitica?moduloId=1: KPIs y progreso por estudiante (docente del curso o ADMIN). */
export async function GET(req: NextRequest) {
  const { user, res } = await usuarioApi("DOCENTE");
  if (res) return res;
  const moduloId = parseId(req.nextUrl.searchParams.get("moduloId"));
  if (!moduloId) return error(400, "moduloId es obligatorio");
  const cursoId = await cursoDeModulo(moduloId).catch(() => null);
  if (!cursoId) return error(404, "Módulo no encontrado");
  if (!gestiona(await accesoCurso(user, cursoId))) return error(403, "No eres docente de este curso");
  const data = await getAnaliticaModulo(moduloId);
  return data ? json(data) : error(404, "Módulo no encontrado");
}
