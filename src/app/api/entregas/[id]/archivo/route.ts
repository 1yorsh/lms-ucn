import { NextResponse } from "next/server";
import { get } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { error, parseId, usuarioApi } from "@/server/http";
import { accesoCurso, gestiona } from "@/server/services/permisos";
import { esBlobPrivado, tokenPrivado } from "@/server/services/archivos";

/** Tipos que el navegador puede mostrar sin riesgo; el resto se descarga. */
const SE_MUESTRAN = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);

/** Abre el archivo de una entrega: sólo su equipo y los docentes del curso. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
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

  // Entregas antiguas (almacén público): se redirige como antes.
  if (!esBlobPrivado(e.archivoUrl)) {
    return NextResponse.redirect(e.archivoUrl, { headers: { "Cache-Control": "private, no-store" } });
  }

  // Entregas privadas: el archivo pasa por aquí, sólo después de revisar el permiso.
  const r = await get(e.archivoUrl, { access: "private", token: tokenPrivado() }).catch(() => null);
  if (!r || r.statusCode !== 200) return error(404, "No se encontró el archivo de la entrega");
  const tipo = (r.blob.contentType || "application/octet-stream").split(";")[0].trim().toLowerCase();
  const disposicion = SE_MUESTRAN.has(tipo) ? "inline" : "attachment";
  return new NextResponse(r.stream, {
    headers: {
      "Content-Type": tipo,
      "Content-Length": String(r.blob.size),
      "Content-Disposition": `${disposicion}; filename*=UTF-8''${encodeURIComponent(e.archivoNombre)}`,
      "X-Content-Type-Options": "nosniff",
      // Aunque alguien lograra subir algo dañino, el navegador no ejecutará scripts desde aquí.
      // (El visor de PDF de Chrome no abre con "sandbox", por eso el PDF queda fuera; su contenido ya se verificó.)
      ...(tipo === "application/pdf" ? {} : { "Content-Security-Policy": "sandbox; default-src 'none'; img-src 'self' data:" }),
      "Cache-Control": "private, no-store",
    },
  });
}
