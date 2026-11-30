import { NextRequest } from "next/server";
import { getProgresoModulo } from "@/server/queries/curso";
import { error, json, parseId, usuarioApi } from "@/server/http";

/** GET /api/progreso?moduloId=1: progreso del usuario autenticado en un módulo. */
export async function GET(req: NextRequest) {
  const { user, res } = await usuarioApi();
  if (res) return res;
  const moduloId = parseId(req.nextUrl.searchParams.get("moduloId"));
  if (!moduloId) return error(400, "moduloId es obligatorio");
  return json(await getProgresoModulo(user.id, moduloId));
}
