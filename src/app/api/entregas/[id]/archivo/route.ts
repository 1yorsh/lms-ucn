import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { error, parseId, usuarioApi } from "@/server/http";
import { accesoCurso, gestiona } from "@/server/services/permisos";

/** Abre el archivo de una entrega: sólo su autor y los docentes del curso. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, res } = await usuarioApi();
  if (res) return res;
  const id = parseId((await params).id);
  if (!id) return error(400, "Id inválido");
  const e = await prisma.entrega.findUnique({
    where: { id },
    select: { usuarioId: true, archivoUrl: true, item: { select: { modulo: { select: { cursoId: true } } } } },
  });
  if (!e) return error(404, "La entrega no existe");
  if (e.usuarioId !== user.id && !gestiona(await accesoCurso(user, e.item.modulo.cursoId))) return error(403, "No puedes ver esta entrega");
  return NextResponse.redirect(e.archivoUrl, { headers: { "Cache-Control": "private, no-store" } });
}
