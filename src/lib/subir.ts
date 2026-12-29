import { upload } from "@vercel/blob/client";
import { accesoEntregas } from "@/server/actions/entregas";
import { ALMACEN_LOCAL, PREFIJO_LOCAL, type DestinoSubida } from "./archivos";
import { conBase } from "./ruta-base";

/** Sube un archivo desde el navegador y devuelve la dirección con que se guarda en la base de datos. */
export async function subirArchivo(ruta: string, file: File, destino: DestinoSubida, onAvance?: (pct: number) => void): Promise<string> {
  if (ALMACEN_LOCAL) return subirAlServidor(ruta, file, destino, onAvance);
  // Las entregas de estudiantes son privadas: sólo las abren su autor y el docente.
  const access = destino.tipo === "entrega" ? await accesoEntregas() : "public";
  const blob = await upload(ruta, file, {
    access,
    handleUploadUrl: "/api/subir",
    clientPayload: JSON.stringify(destino),
    multipart: file.size > 20 * 1024 * 1024,
    onUploadProgress: (p) => onAvance?.(p.percentage),
  });
  return blob.url;
}

/** XMLHttpRequest y no fetch: es la única forma de mostrar el avance de la subida. */
function subirAlServidor(ruta: string, file: File, destino: DestinoSubida, onAvance?: (pct: number) => void) {
  return new Promise<string>((ok, mal) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `${conBase(PREFIJO_LOCAL + ruta)}?destino=${encodeURIComponent(JSON.stringify(destino))}`);
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => e.lengthComputable && onAvance?.((e.loaded / e.total) * 100);
    xhr.onload = () => {
      const r = xhr.response as { url?: string; error?: string } | null;
      if (xhr.status === 200 && r?.url) ok(r.url);
      else mal(new Error(r?.error ?? (xhr.status === 413 ? "El archivo supera el máximo que acepta el servidor." : "No se pudo subir el archivo.")));
    };
    xhr.onerror = () => mal(new Error("Se cortó la conexión durante la subida. Inténtalo de nuevo."));
    xhr.send(file);
  });
}
