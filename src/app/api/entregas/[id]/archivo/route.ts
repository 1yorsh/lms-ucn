import { NextResponse } from "next/server";
import { get } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { error, parseId, usuarioApi } from "@/server/http";
import { ALMACEN_LOCAL } from "@/lib/archivos";
import { cabecerasArchivo, responderLocal, rutaDeUrl } from "@/server/services/almacen-local";
import { accesoCurso, gestiona } from "@/server/services/permisos";
import { esBlobPrivado, tokenPrivado } from "@/server/services/archivos";

/** Abre el archivo de una entrega: sólo su equipo y los docentes del curso. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { user, res } = await usuarioApi();
  if (res) return res;
  const id = parseId((await params).id);
  if (!id) return error(400, "Id inválido");
  const e = await prisma.entrega.findUnique({
    where: { id },
    select: { usuarioId: true, integrantes: true, archivoUrl: true, archivoNombre: true, item: { select: { modulo: { select: { cursoId: true } } } } },
  });
  if (!e) return error(404, "La entrega no existe");
  if (e.usuarioId !== user.id && !e.integrantes.includes(user.id) && !gestiona(await accesoCurso(user, e.item.modulo.cursoId))) return error(403, "No puedes ver esta entrega");

  // Entregas en el disco del servidor (instalación con Docker).
  const ruta = ALMACEN_LOCAL ? rutaDeUrl(e.archivoUrl) : null;
  if (ruta) return (await responderLocal(req, ruta, e.archivoNombre)) ?? error(404, "No se encontró el archivo de la entrega");

  // Entregas antiguas (almacén público): se redirige como antes.
  if (!esBlobPrivado(e.archivoUrl)) {
    return NextResponse.redirect(e.archivoUrl, { headers: { "Cache-Control": "private, no-store" } });
  }

  // Entregas privadas: el archivo pasa por aquí, sólo después de revisar el permiso.
  const r = await get(e.archivoUrl, { access: "private", token: tokenPrivado() }).catch(() => null);
  if (!r || r.statusCode !== 200) return error(404, "No se encontró el archivo de la entrega");
  const tipo = (r.blob.contentType || "application/octet-stream").split(";")[0].trim().toLowerCase();
  return new NextResponse(r.stream, {
    headers: { ...cabecerasArchivo(tipo, e.archivoNombre), "Content-Length": String(r.blob.size) },
  });
}
