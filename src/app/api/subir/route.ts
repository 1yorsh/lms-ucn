import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { tokenPrivado } from "@/server/services/archivos";
import { autorizarSubida } from "@/server/services/subidas";

function tipoDestino(clientPayload: string | null | undefined) {
  try {
    return (JSON.parse(clientPayload ?? "null") as { tipo?: unknown } | null)?.tipo;
  } catch {
    return undefined;
  }
}

/**
 * Subida directa del navegador a Vercel Blob (sin pasar el archivo por el servidor,
 * que en Vercel admite sólo 4,5 MB por petición). Aquí sólo se autoriza.
 * En un servidor propio no se usa: las subidas van a /api/archivos.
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
        const { tipos, max } = await autorizarSubida(pathname, clientPayload);
        return { allowedContentTypes: tipos, maximumSizeInBytes: max, addRandomSuffix: true };
      },
    });
    return NextResponse.json(res);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "No se pudo autorizar la subida.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
