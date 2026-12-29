import "server-only";
import { del, get, head } from "@vercel/blob";
import { ALMACEN_LOCAL, PREFIJO_LOCAL } from "@/lib/archivos";
import { borrarLocal, infoLocal, primerosBytesLocal, rutaDeUrl } from "./almacen-local";

/**
 * Entregas de estudiantes en un almacén PRIVADO de Vercel Blob.
 * Se activa al agregar en Vercel la variable BLOB_PRIVADO_READ_WRITE_TOKEN (el token de
 * lectura y escritura de un almacén creado como "Private"). Sin ella, las entregas siguen
 * en el almacén público de siempre, para que nada se rompa mientras se configura.
 */
export const tokenPrivado = () => process.env.BLOB_PRIVADO_READ_WRITE_TOKEN || undefined;
export const entregasPrivadas = () => !!tokenPrivado();

/** Las URLs privadas de Vercel Blob tienen la forma https://<id>.private.blob.vercel-storage.com/… */
export const esBlobPrivado = (url: string) => /\.private\.blob\.vercel-storage\.com$/.test(safeHost(url));

function safeHost(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

/** Opciones de acceso del SDK según dónde vive el archivo. */
const opciones = (url: string) => (esBlobPrivado(url) ? { token: tokenPrivado() } : {});

/**
 * Comprueba que una URL recibida del navegador sea un archivo de NUESTRO almacén
 * (Vercel Blob o el disco del servidor), que esté dentro de la carpeta esperada y que su contenido corresponda
 * al tipo declarado (un PDF que de verdad sea PDF). Devuelve sus datos reales.
 */
export async function verificarBlob(url: string, prefijo: string) {
  if (ALMACEN_LOCAL) return verificarLocal(url, prefijo);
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
  const info = await head(url, opciones(url)).catch(() => null);
  if (!info) throw new Error("No se encontró el archivo subido. Intenta subirlo de nuevo.");

  const tipo = info.contentType || null;
  const inicio = await primerosBytes(info.url);
  if (!inicio || !contenidoCoincide(tipo, inicio)) {
    await borrarBlobs([info.url]);
    throw new Error(NO_COINCIDE);
  }
  return { url: info.url, bytes: info.size, tipo, ruta };
}

const NO_COINCIDE = "El archivo no es lo que dice ser (su contenido no corresponde a su tipo). Revísalo y súbelo de nuevo.";

async function verificarLocal(url: string, prefijo: string) {
  const ruta = rutaDeUrl(url);
  if (!ruta?.startsWith(prefijo)) throw new Error("El archivo no corresponde a esta entrega.");
  const info = await infoLocal(ruta);
  if (!info) throw new Error("No se encontró el archivo subido. Intenta subirlo de nuevo.");
  if (!contenidoCoincide(info.tipo, await primerosBytesLocal(ruta, 512))) {
    await borrarLocal(ruta);
    throw new Error(NO_COINCIDE);
  }
  return { url: PREFIJO_LOCAL + ruta, bytes: info.bytes, tipo: info.tipo, ruta };
}

/** Lee sólo el comienzo del archivo (suficiente para reconocer su formato). */
async function primerosBytes(url: string, n = 512): Promise<Uint8Array | null> {
  const privado = esBlobPrivado(url);
  const r = await get(url, { access: privado ? "private" : "public", useCache: false, ...opciones(url) }).catch(() => null);
  if (!r || r.statusCode !== 200) return null;
  const lector = r.stream.getReader();
  const partes: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < n) {
      const { done, value } = await lector.read();
      if (done || !value) break;
      partes.push(value);
      total += value.length;
    }
  } finally {
    await lector.cancel().catch(() => {});
  }
  const out = new Uint8Array(Math.min(total, n));
  let i = 0;
  for (const p of partes) {
    const parte = p.subarray(0, out.length - i);
    out.set(parte, i);
    i += parte.length;
    if (i >= out.length) break;
  }
  return out;
}

const empieza = (b: Uint8Array, firma: number[], desde = 0) => firma.every((x, i) => b[desde + i] === x);
const ZIP = [0x50, 0x4b, 0x03, 0x04];
const ZIP_VACIO = [0x50, 0x4b, 0x05, 0x06];
const OLE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]; // .doc, .xls, .ppt antiguos

/** Texto: sin bytes nulos y que no sea una página web disfrazada. */
function esTexto(b: Uint8Array) {
  if (b.includes(0)) return false;
  const txt = new TextDecoder("utf-8", { fatal: false }).decode(b).replace(/^\uFEFF/, "").trimStart().toLowerCase();
  return !/^(<!doctype|<html|<script|<svg|<\?xml)/.test(txt);
}

/** Compara la "firma" de los primeros bytes con el tipo que declaró el navegador. */
export function contenidoCoincide(tipo: string | null, b: Uint8Array): boolean {
  const t = (tipo ?? "").split(";")[0].trim().toLowerCase();
  if (t === "application/pdf") return empieza(b, [0x25, 0x50, 0x44, 0x46]); // %PDF
  if (t === "image/png") return empieza(b, [0x89, 0x50, 0x4e, 0x47]);
  if (t === "image/jpeg") return empieza(b, [0xff, 0xd8, 0xff]);
  if (t === "image/webp") return empieza(b, [0x52, 0x49, 0x46, 0x46]) && empieza(b, [0x57, 0x45, 0x42, 0x50], 8);
  if (t === "application/msword" || t === "application/vnd.ms-powerpoint") return empieza(b, OLE);
  // En Windows el navegador declara los .csv como "vnd.ms-excel": se acepta Excel antiguo o texto.
  if (t === "application/vnd.ms-excel") return empieza(b, OLE) || esTexto(b);
  if (t.startsWith("application/vnd.openxmlformats-officedocument.") || t.startsWith("application/vnd.oasis.opendocument.") || t === "application/zip" || t === "application/x-zip-compressed") {
    return empieza(b, ZIP) || empieza(b, ZIP_VACIO);
  }
  if (t === "text/plain" || t === "text/csv") return esTexto(b);
  if (t.startsWith("video/")) return true; // los videos sólo los suben docentes
  return false;
}

/** Borra archivos del almacén sin interrumpir la acción si falla (p. ej. ya no existen). */
export async function borrarBlobs(urls: (string | null | undefined)[]) {
  if (ALMACEN_LOCAL) {
    const rutas = urls.map((u) => (u ? rutaDeUrl(u) : null)).filter((r): r is string => !!r);
    await Promise.all(rutas.map((r) => borrarLocal(r).catch((e) => console.error("[archivos] no se pudo borrar", e))));
  }
  const lista = urls.filter((u): u is string => !!u && /\.blob\.vercel-storage\.com\//.test(u));
  if (!lista.length) return;
  const privados = lista.filter(esBlobPrivado);
  const publicos = lista.filter((u) => !esBlobPrivado(u));
  if (publicos.length && process.env.BLOB_READ_WRITE_TOKEN) {
    await del(publicos).catch((e) => console.error("[blob] no se pudo borrar", e));
  }
  if (privados.length && tokenPrivado()) {
    await del(privados, { token: tokenPrivado() }).catch((e) => console.error("[blob] no se pudo borrar (privado)", e));
  }
}
