import "server-only";
import { randomBytes } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, open, readdir, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { MB, PREFIJO_LOCAL } from "@/lib/archivos";

/**
 * Almacén de archivos en el disco del servidor (instalación con Docker).
 * Las rutas tienen la misma forma que en Vercel Blob: cursos/…, tutoriales/… y entregas/….
 * Nada se sirve directo desde el disco: todo pasa por /api/archivos o /api/entregas, que revisan permisos.
 */
const raiz = () => path.resolve(process.env.ARCHIVOS_DIR || "archivos");

/** El tipo sale de la extensión, nunca de lo que diga el navegador. */
const TIPOS: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  odt: "application/vnd.oasis.opendocument.text",
  odp: "application/vnd.oasis.opendocument.presentation",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  zip: "application/zip",
  txt: "text/plain",
  csv: "text/csv",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};
export const tipoDeRuta = (ruta: string) => TIPOS[path.extname(ruta).slice(1).toLowerCase()] ?? null;

/** Sólo letras, números, punto, guion y guion bajo en cada tramo: sin "..", archivos ocultos ni barras raras. */
const RUTA_VALIDA = /^(cursos|tutoriales|entregas)(\/[A-Za-z0-9_-][A-Za-z0-9._-]*)+$/;

export const rutaValida = (ruta: string) => ruta.length <= 400 && RUTA_VALIDA.test(ruta);

function enDisco(ruta: string) {
  const base = raiz();
  const completa = path.join(base, ruta);
  if (!rutaValida(ruta) || !completa.startsWith(base + path.sep)) throw new Error("Ruta de archivo no permitida.");
  return completa;
}

/** "/api/archivos/cursos/1/a.pdf" → "cursos/1/a.pdf"; null si no es una dirección de este almacén. */
export function rutaDeUrl(url: string) {
  if (!url.startsWith(PREFIJO_LOCAL)) return null;
  const ruta = url.slice(PREFIJO_LOCAL.length);
  return rutaValida(ruta) ? ruta : null;
}

export class ArchivoMuyGrande extends Error {
  constructor(max: number) {
    super(`El archivo supera el máximo de ${Math.round(max / MB)} MB.`);
  }
}

/** Guarda el archivo con un sufijo al azar y devuelve su dirección. Si algo falla, no deja restos en el disco. */
export async function guardarLocal(ruta: string, cuerpo: ReadableStream<Uint8Array>, max: number) {
  const ext = path.extname(ruta);
  const final = `${ruta.slice(0, ruta.length - ext.length)}-${randomBytes(12).toString("hex")}${ext}`;
  const destino = enDisco(final);
  const parcial = `${destino}.parcial`;
  await mkdir(path.dirname(destino), { recursive: true });
  let total = 0;
  const limite = new Transform({
    transform(trozo: Buffer, _enc, listo) {
      total += trozo.length;
      if (total > max) listo(new ArchivoMuyGrande(max));
      else listo(null, trozo);
    },
  });
  try {
    await pipeline(Readable.fromWeb(cuerpo as Parameters<typeof Readable.fromWeb>[0]), limite, createWriteStream(parcial, { flags: "wx" }));
    await rename(parcial, destino);
  } catch (e) {
    await rm(parcial, { force: true });
    throw e;
  }
  return PREFIJO_LOCAL + final;
}

/** Tamaño y tipo del archivo, o null si no existe. */
export async function infoLocal(ruta: string) {
  const s = await stat(enDisco(ruta)).catch(() => null);
  return s?.isFile() ? { bytes: s.size, tipo: tipoDeRuta(ruta) } : null;
}

export async function primerosBytesLocal(ruta: string, n: number): Promise<Uint8Array> {
  const f = await open(enDisco(ruta), "r");
  try {
    const { buffer, bytesRead } = await f.read(Buffer.alloc(n), 0, n, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await f.close();
  }
}

export async function borrarLocal(ruta: string) {
  await rm(enDisco(ruta), { force: true });
}

/** Borra de la carpeta los archivos que no están en `conservar` (subidas que nunca se enviaron). */
export async function limpiarCarpeta(carpeta: string, conservar: (string | null | undefined)[]) {
  const dir = carpeta.replace(/\/$/, "");
  const siguen = new Set(conservar.map((u) => (u ? rutaDeUrl(u) : null)));
  const nombres = await readdir(enDisco(dir)).catch(() => [] as string[]);
  await Promise.all(nombres.map((n) => `${dir}/${n}`).filter((r) => !r.endsWith(".parcial") && !siguen.has(r)).map(borrarLocal));
}

/** Tipos que el navegador puede mostrar sin riesgo; el resto se descarga. */
const SE_MUESTRAN = /^(application\/pdf|image\/(png|jpeg|webp)|video\/(mp4|webm|quicktime))$/;

/** Cabeceras comunes para entregar un archivo subido por una persona. */
export function cabecerasArchivo(tipo: string, nombre: string) {
  return {
    "Content-Type": tipo,
    "Content-Disposition": `${SE_MUESTRAN.test(tipo) ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(nombre)}`,
    "X-Content-Type-Options": "nosniff",
    // Aunque alguien lograra subir algo dañino, el navegador no ejecutará scripts desde aquí.
    // (El visor de PDF de Chrome no abre con "sandbox", por eso el PDF queda fuera; su contenido ya se verificó.)
    ...(tipo === "application/pdf" ? {} : { "Content-Security-Policy": "sandbox; default-src 'none'; img-src 'self' data:; media-src 'self'" }),
    "Cache-Control": "private, no-store",
  };
}

/** Respuesta con el archivo. Admite pedidos por tramos (Range), necesarios para adelantar un video. */
export async function responderLocal(req: Request, ruta: string, nombre: string): Promise<Response | null> {
  const info = await infoLocal(ruta);
  if (!info) return null;
  const headers = new Headers(cabecerasArchivo(info.tipo ?? "application/octet-stream", nombre));
  headers.set("Accept-Ranges", "bytes");

  let desde = 0;
  let hasta = info.bytes - 1;
  let status = 200;
  const m = req.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (m && (m[1] || m[2])) {
    if (m[1]) {
      desde = Number(m[1]);
      if (m[2]) hasta = Math.min(hasta, Number(m[2]));
    } else desde = Math.max(0, info.bytes - Number(m[2])); // "bytes=-500": los últimos 500
    if (desde > hasta) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${info.bytes}` } });
    status = 206;
    headers.set("Content-Range", `bytes ${desde}-${hasta}/${info.bytes}`);
  }
  headers.set("Content-Length", String(Math.max(0, hasta - desde + 1)));
  if (info.bytes === 0) return new Response(null, { status, headers });
  const flujo = createReadStream(enDisco(ruta), { start: desde, end: hasta });
  return new Response(Readable.toWeb(flujo) as unknown as ReadableStream, { status, headers });
}
