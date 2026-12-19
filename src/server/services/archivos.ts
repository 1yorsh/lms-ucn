import "server-only";
import { del, head } from "@vercel/blob";

/**
 * Comprueba que una URL recibida del navegador sea un archivo de NUESTRO almacén
 * Vercel Blob y que esté dentro de la carpeta esperada. Devuelve sus datos reales.
 */
export async function verificarBlob(url: string, prefijo: string) {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new Error("La dirección del archivo no es válida.");
  }
  if (u.protocol !== "https:" || !u.hostname.endsWith(".blob.vercel-storage.com")) {
    throw new Error("El archivo no está en el almacenamiento de la plataforma.");
  }
  const ruta = decodeURIComponent(u.pathname.replace(/^\//, ""));
  if (!ruta.startsWith(prefijo)) throw new Error("El archivo no corresponde a esta entrega.");
  const info = await head(url).catch(() => null);
  if (!info) throw new Error("No se encontró el archivo subido. Intenta subirlo de nuevo.");
  return { url: info.url, bytes: info.size, tipo: info.contentType || null, ruta };
}

/** Borra archivos del almacén sin interrumpir la acción si falla (p. ej. ya no existen). */
export async function borrarBlobs(urls: (string | null | undefined)[]) {
  const lista = urls.filter((u): u is string => !!u && /\.blob\.vercel-storage\.com\//.test(u));
  if (!lista.length || !process.env.BLOB_READ_WRITE_TOKEN) return;
  await del(lista).catch((e) => console.error("[blob] no se pudo borrar", e));
}
