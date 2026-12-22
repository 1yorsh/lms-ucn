import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { esAdmin } from "@/lib/auth-guards";
import { exigirGestion } from "@/server/services/permisos";
import { verificarAcceso } from "@/server/services/acceso";
import { tokenPrivado } from "@/server/services/archivos";
import {
  MAX_DOCUMENTO, MAX_ENTREGA, MAX_IMAGEN, MAX_VIDEO, PREFIJO_TUTORIALES, TIPOS_DOCUMENTO, TIPOS_ENTREGA, TIPOS_IMAGEN,
  TIPOS_VIDEO, TIPOS_VIDEO_TUTORIAL, prefijoContenido, prefijoEntrega,
} from "@/lib/archivos";

const destinoSchema = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("contenido"), cursoId: z.number().int().positive(), video: z.boolean().optional() }),
  z.object({ tipo: z.literal("tutorial"), video: z.boolean().optional() }),
  z.object({ tipo: z.literal("entrega"), itemId: z.number().int().positive() }),
]);

function tipoDestino(clientPayload: string | null | undefined) {
  try {
    return (JSON.parse(clientPayload ?? "null") as { tipo?: unknown } | null)?.tipo;
  } catch {
    return undefined;
  }
}

/**
 * Subida directa del navegador a Vercel Blob (sin pasar el archivo por el servidor,
 * que en Vercel admite sólo 4,5 MB por petición). Aquí sólo se autoriza: quién sube,
 * a qué carpeta, qué tipo de archivo y cuánto pesa.
 */
export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: "Falta conectar el almacenamiento de archivos (Vercel Blob) al proyecto." },
      { status: 503 },
    );
  }
  const body = (await request.json()) as HandleUploadBody;
  // Las entregas de estudiantes van al almacén privado (si está configurado).
  const esEntrega = body.type === "blob.generate-client-token" && tipoDestino(body.payload.clientPayload) === "entrega";
  try {
    const res = await handleUpload({
      body,
      request,
      token: esEntrega ? tokenPrivado() : undefined,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const session = await auth();
        const user = session?.user;
        if (!user?.id) throw new Error("Debes iniciar sesión.");
        const destino = destinoSchema.parse(JSON.parse(clientPayload ?? "null"));

        if (destino.tipo === "contenido") {
          await exigirGestion(user, destino.cursoId);
          if (!pathname.startsWith(prefijoContenido(destino.cursoId))) throw new Error("Ruta de archivo no permitida.");
          return {
            allowedContentTypes: destino.video ? TIPOS_VIDEO : TIPOS_DOCUMENTO,
            maximumSizeInBytes: destino.video ? MAX_VIDEO : MAX_DOCUMENTO,
            addRandomSuffix: true,
          };
        }

        if (destino.tipo === "tutorial") {
          if (!esAdmin(user.rol)) throw new Error("Sólo un administrador puede subir tutoriales.");
          if (!pathname.startsWith(PREFIJO_TUTORIALES)) throw new Error("Ruta de archivo no permitida.");
          return {
            allowedContentTypes: destino.video ? TIPOS_VIDEO_TUTORIAL : TIPOS_IMAGEN,
            maximumSizeInBytes: destino.video ? MAX_VIDEO : MAX_IMAGEN,
            addRandomSuffix: true,
          };
        }

        const { item } = await verificarAcceso(user, destino.itemId);
        if (!item.pideEntrega) throw new Error("Esta píldora no recibe entregas.");
        const previa = await prisma.entrega.findUnique({
          where: { usuarioId_itemId: { usuarioId: user.id, itemId: item.id } },
          select: { estado: true },
        });
        if (previa?.estado === "Corregida") throw new Error("Tu entrega ya fue corregida.");
        if (!pathname.startsWith(prefijoEntrega(item.id, user.id))) throw new Error("Ruta de archivo no permitida.");
        return { allowedContentTypes: TIPOS_ENTREGA, maximumSizeInBytes: MAX_ENTREGA, addRandomSuffix: true };
      },
    });
    return NextResponse.json(res);
  } catch (e) {
    const msg = e instanceof z.ZodError ? "Datos de subida inválidos." : e instanceof Error ? e.message : "No se pudo autorizar la subida.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
