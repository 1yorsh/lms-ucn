import { getModulos } from "@/server/queries/curso";
import { json, usuarioApi } from "@/server/http";

/** GET /api/modulos: módulos publicados (los docentes reciben también borradores). */
export async function GET() {
  const { user, res } = await usuarioApi();
  if (res) return res;
  return json(await getModulos({ incluirBorradores: user.rol === "DOCENTE" }));
}
