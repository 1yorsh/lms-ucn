import type { ItemLite, LeccionLite, ProgresoLite } from "@/lib/progress-engine";
import type { Pregunta, PreguntaPublica } from "@/lib/quiz";
import type { Adjunto, Criterio } from "@/lib/archivos";

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

// ---------- Vista estudiante ----------
export interface ItemCurso extends ItemLite {
  urlVideo: string | null;
  contenidoHtml: string;
  preguntas: PreguntaPublica[];
  adjuntos: Adjunto[];
  /** Si la píldora pide entrega de archivo (hitos): rúbrica y fecha límite. */
  entrega: { rubrica: Criterio[]; fechaLimite: string | null } | null;
}
export interface LeccionCurso extends Omit<LeccionLite, "items"> {
  objetivo: string | null;
  items: ItemCurso[];
}
export interface ModuloCurso {
  id: number;
  codigo: string;
  title: string;
  descripcion: string | null;
  estado: "Borrador" | "Publicado";
  bloqueoSecuencial: boolean;
  leccionesReqDesafio: number;
  lecciones: LeccionCurso[];
}
export interface ModuloResumen {
  id: number;
  codigo: string;
  title: string;
  orden: number;
  estado: "Borrador" | "Publicado";
}

// ---------- Panel docente ----------
export interface FilaItemAnalitica {
  id: number;
  title: string;
  tipoContenido: ItemLite["tipoContenido"];
  duracionMin: number;
  clave: number; // leccion.orden * 100 + item.orden
  leccionTitle: string;
}
export interface EstudianteAnalitica {
  usuarioId: string;
  nombre: string;
  correo: string;
  completados: number;
  avance: number; // %
  quizPromedio: number | null;
  ultimaActividad: string | null;
  progresos: (ProgresoLite & { intentos: number })[];
}
export interface AnaliticaModulo {
  modulo: ModuloResumen;
  items: FilaItemAnalitica[];
  estudiantes: EstudianteAnalitica[];
  kpis: { activos: number; avancePromedio: number; quizPromedio: number | null; rezagados: number };
  /** Las preguntas de quiz con más errores en el primer intento. */
  errores: PreguntaConErrores[];
}
export interface PreguntaConErrores {
  itemId: number;
  num: number;
  pildora: string;
  preg: string;
  correcta: string;
  /** Alternativa incorrecta más elegida. */
  confusion: string;
  fallos: number;
  total: number;
}

export interface ItemConstructor {
  id: number;
  leccionId: number;
  title: string;
  tipoContenido: ItemLite["tipoContenido"];
  duracionMin: number;
  orden: number;
  urlVideo: string | null;
  contenidoHtml: string | null;
  preguntas: Pregunta[];
  progresos: number;
  adjuntos: Adjunto[];
  pideEntrega: boolean;
  rubrica: Criterio[];
  fechaLimite: string | null;
  entregas: number;
}
export interface LeccionConstructor {
  id: number;
  moduloId: number;
  subgrupo: string;
  title: string;
  objetivo: string | null;
  orden: number;
  progresos: number;
  items: ItemConstructor[];
}
export interface ModuloConstructor extends ModuloResumen {
  descripcion: string | null;
  bloqueoSecuencial: boolean;
  leccionesReqDesafio: number;
  progresos: number;
  lecciones: LeccionConstructor[];
}

// ---------- Entregas (hitos) ----------
export interface PuntajeCriterio {
  criterio: string;
  puntos: number;
  max: number;
}
export interface EntregaVista {
  id: number;
  estado: "Enviada" | "Corregida" | "Reenvio";
  archivoNombre: string;
  archivoBytes: number;
  /** Ruta protegida para abrir el archivo (revisa permisos y redirige). */
  href: string;
  equipo: string | null;
  comentarioEstudiante: string | null;
  version: number;
  enviadaAt: string;
  atrasada: boolean;
  /** Quien subió la entrega, si fue un compañero de equipo; null si es propia. */
  subidaPor: string | null;
  /** Compañeros de equipo elegidos al entregar (ids de usuario). */
  integrantes: string[];
  /** Corrección: sólo se envía al estudiante cuando la entrega está Corregida o Reenvio. */
  puntajes: PuntajeCriterio[] | null;
  nota: number | null;
  comentarioDocente: string | null;
  corregidaAt: string | null;
}
export interface FilaEntregaDocente {
  usuarioId: string;
  nombre: string;
  correo: string;
  entrega: EntregaVista | null;
  /** Nombre del compañero que entregó por su equipo (la corrección se hace en esa entrega). */
  enEquipoDe: string | null;
}
export interface HitoDocente {
  itemId: number;
  title: string;
  modulo: string;
  fechaLimite: string | null;
  rubrica: import("@/lib/archivos").Criterio[];
  enviadas: number;
  corregidas: number;
}

// ---------- Preguntas bajo cada píldora ----------
export interface AutorPregunta {
  nombre: string;
  avatarUrl: string | null;
}
export interface RespuestaVista {
  id: number;
  texto: string;
  createdAt: string;
  esDocente: boolean;
  autor: AutorPregunta;
  esMia: boolean;
}
export interface PreguntaVista {
  id: number;
  texto: string;
  createdAt: string;
  /** true cuando el docente ya respondió. */
  respondida: boolean;
  autor: AutorPregunta;
  esMia: boolean;
  respuestas: RespuestaVista[];
}
export interface PreguntaDocente extends PreguntaVista {
  pildora: { id: number; title: string; moduloId: number; moduloCodigo: string; moduloOrden: number; leccion: string };
}
