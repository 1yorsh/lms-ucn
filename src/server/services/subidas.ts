import "server-only";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { esAdmin } from "@/lib/auth-guards";
import {
  MAX_DOCUMENTO, MAX_ENTREGA, MAX_IMAGEN, MAX_VIDEO, PREFIJO_TUTORIALES, TIPOS_DOCUMENTO, TIPOS_ENTREGA, TIPOS_IMAGEN,
  TIPOS_VIDEO, TIPOS_VIDEO_TUTORIAL, prefijoContenido, prefijoEntrega,
} from "@/lib/archivos";
import { verificarAcceso } from "./acceso";
import { exigirGestion } from "./permisos";

const destinoSchema = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("contenido"), cursoId: z.number().int().positive(), video: z.boolean().optional() }),
  z.object({ tipo: z.literal("tutorial"), video: z.boolean().optional() }),
  z.object({ tipo: z.literal("entrega"), itemId: z.number().int().positive() }),
]);

/**
 * Autoriza una subida: quién sube, a qué carpeta, qué tipos de archivo y cuánto puede pesar.
 * La usan los dos almacenes (Vercel Blob y el disco del servidor). Lanza un Error legible si no se permite.
 */
export async function autorizarSubida(ruta: string, destinoJson: string | null | undefined): Promise<{ tipos: string[]; max: number }> {
  const user = (await auth())?.user;
  if (!user?.id) throw new Error("Debes iniciar sesión.");
  let crudo: unknown = null;
  try {
    crudo = JSON.parse(destinoJson ?? "null");
  } catch {
    // destinoSchema lo rechaza abajo
  }
  const r = destinoSchema.safeParse(crudo);
  if (!r.success) throw new Error("Datos de subida inválidos.");
  const destino = r.data;
  const exigirCarpeta = (prefijo: string) => {
    if (!ruta.startsWith(prefijo)) throw new Error("Ruta de archivo no permitida.");
  };

  if (destino.tipo === "contenido") {
    await exigirGestion(user, destino.cursoId);
    exigirCarpeta(prefijoContenido(destino.cursoId));
    return destino.video ? { tipos: TIPOS_VIDEO, max: MAX_VIDEO } : { tipos: TIPOS_DOCUMENTO, max: MAX_DOCUMENTO };
  }

  if (destino.tipo === "tutorial") {
    if (!esAdmin(user.rol)) throw new Error("Sólo un administrador puede subir tutoriales.");
    exigirCarpeta(PREFIJO_TUTORIALES);
    return destino.video ? { tipos: TIPOS_VIDEO_TUTORIAL, max: MAX_VIDEO } : { tipos: TIPOS_IMAGEN, max: MAX_IMAGEN };
  }

  const { item } = await verificarAcceso(user, destino.itemId);
  if (!item.pideEntrega) throw new Error("Esta píldora no recibe entregas.");
  const previa = await prisma.entrega.findUnique({
    where: { usuarioId_itemId: { usuarioId: user.id, itemId: item.id } },
    select: { estado: true },
  });
  if (previa?.estado === "Corregida") throw new Error("Tu entrega ya fue corregida.");
  exigirCarpeta(prefijoEntrega(item.id, user.id));
  return { tipos: TIPOS_ENTREGA, max: MAX_ENTREGA };
}
