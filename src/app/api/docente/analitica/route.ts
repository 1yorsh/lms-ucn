import { NextRequest } from "next/server";
import { getAnaliticaModulo } from "@/server/queries/docente";
import { error, json, parseId, usuarioApi } from "@/server/http";

/** GET /api/docente/analitica?moduloId=1: KPIs y progreso por estudiante (sólo DOCENTE). */
export async function GET(req: NextRequest) {
  const { res } = await usuarioApi("DOCENTE");
  if (res) return res;
  const moduloId = parseId(req.nextUrl.searchParams.get("moduloId"));
  if (!moduloId) return error(400, "moduloId es obligatorio");
  const data = await getAnaliticaModulo(moduloId);
  return data ? json(data) : error(404, "Módulo no encontrado");
}
