import { z } from "zod";

/**
 * Archivos del LMS. Se guardan en Vercel Blob o, en un servidor propio, en su disco
 * (ALMACEN_LOCAL; ver src/server/services/almacen-local.ts).
 *  - contenido: videos y documentos que el docente sube desde el Panel Docente.
 *  - tutorial:  video o portada de Desarrollo docente (sólo ADMIN).
 *  - entrega:   archivo que el estudiante sube en un hito del trabajo aplicado.
 * Las rutas dentro del almacén siempre empiezan con un prefijo que el servidor valida.
 */
export type DestinoSubida = { tipo: "contenido"; cursoId: number; video?: boolean } | { tipo: "tutorial"; video?: boolean } | { tipo: "entrega"; itemId: number };

export const MB = 1024 * 1024;
export const MAX_VIDEO = 500 * MB;
export const MAX_DOCUMENTO = 50 * MB;
export const MAX_ENTREGA = 25 * MB;

const DOCUMENTOS = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.oasis.opendocument.text",
  "application/vnd.oasis.opendocument.presentation",
  "application/vnd.oasis.opendocument.spreadsheet",
  "application/zip",
  "application/x-zip-compressed",
  "text/plain",
  "text/csv",
  "image/png",
  "image/jpeg",
  "image/webp",
];
export const TIPOS_VIDEO = ["video/mp4", "video/webm", "video/quicktime"];
/** Los tutoriales se ven en cualquier navegador: sin .mov, que Chrome y Edge no siempre reproducen. */
export const TIPOS_VIDEO_TUTORIAL = ["video/mp4", "video/webm"];
export const TIPOS_IMAGEN = ["image/png", "image/jpeg", "image/webp"];
export const TIPOS_DOCUMENTO = DOCUMENTOS;
export const TIPOS_ENTREGA = DOCUMENTOS;

/** Atributo accept de los <input type="file">. */
export const ACCEPT_VIDEO = ".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime";
export const ACCEPT_VIDEO_TUTORIAL = ".mp4,.webm,video/mp4,video/webm";
export const ACCEPT_IMAGEN = ".png,.jpg,.jpeg,.webp";
export const MAX_IMAGEN = 5 * MB;
export const ACCEPT_DOCUMENTO = ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.odt,.odp,.ods,.zip,.txt,.csv,.png,.jpg,.jpeg,.webp";

/** Nombre seguro para la ruta del archivo (sin tildes, espacios ni caracteres raros). */
export function nombreSeguro(nombre: string) {
  const limpio = nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+/, "")
    .slice(-90);
  return limpio || "archivo";
}

export const prefijoContenido = (cursoId: number) => `cursos/${cursoId}/`;
export const PREFIJO_TUTORIALES = "tutoriales/";
export const prefijoEntrega = (itemId: number, usuarioId: string) => `entregas/${itemId}/${usuarioId}/`;

export function formatoBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < MB) return `${Math.round(n / 1024)} KB`;
  return `${(n / MB).toFixed(n < 10 * MB ? 1 : 0).replace(".", ",")} MB`;
}

/** Con almacenamiento local los archivos se guardan en el disco del servidor. Se fija al compilar. */
export const ALMACEN_LOCAL = process.env.NEXT_PUBLIC_ALMACEN === "local";
/** Dirección de los archivos guardados en el servidor: /api/archivos/<ruta dentro del almacén>. */
export const PREFIJO_LOCAL = "/api/archivos/";

/** Archivo subido: enlace https de Vercel Blob o una ruta de este servidor. */
export const urlArchivoSchema = z
  .string()
  .max(1000)
  .refine((v) => v.startsWith(PREFIJO_LOCAL) || z.string().url().safeParse(v).success, "La dirección del archivo no es válida.");

// ---------- Adjuntos de una píldora ----------
export const adjuntoSchema = z.object({
  nombre: z.string().trim().min(1).max(200),
  url: urlArchivoSchema,
  bytes: z.number().int().min(0),
  tipo: z.string().max(200).nullable().optional(),
});
export type Adjunto = z.infer<typeof adjuntoSchema>;

export function parseAdjuntos(json: unknown): Adjunto[] {
  const r = z.array(adjuntoSchema).safeParse(json);
  return r.success ? r.data : [];
}

// ---------- Rúbrica ----------
export const criterioSchema = z.object({
  criterio: z.string().trim().min(1, "Cada criterio necesita un nombre").max(120),
  descripcion: z.string().trim().max(600).default(""),
  puntos: z.coerce.number().int().min(1, "Cada criterio vale al menos 1 punto").max(100),
});
export type Criterio = z.infer<typeof criterioSchema>;
export const rubricaSchema = z.array(criterioSchema).max(12, "Máximo 12 criterios");

export function parseRubrica(json: unknown): Criterio[] {
  const r = rubricaSchema.safeParse(json);
  return r.success ? r.data : [];
}

/** Niveles de logro que el docente marca por criterio. */
export const NIVELES = [
  { id: "logrado", label: "Logrado", factor: 1 },
  { id: "medio", label: "Medianamente logrado", factor: 0.5 },
  { id: "no", label: "No logrado", factor: 0 },
] as const;

/**
 * Escala chilena de 1,0 a 7,0 con exigencia del 60 %:
 * 60 % del puntaje = 4,0. Se redondea a un decimal.
 */
export function notaChilena(obtenido: number, maximo: number, exigencia = 0.6) {
  if (maximo <= 0) return 1;
  const p = Math.min(1, Math.max(0, obtenido / maximo));
  const nota = p < exigencia ? 1 + (3 * p) / exigencia : 4 + (3 * (p - exigencia)) / (1 - exigencia);
  return Math.round(nota * 10) / 10;
}

export const formatoNota = (n: number) => n.toFixed(1).replace(".", ",");
