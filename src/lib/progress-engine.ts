/**
 * Motor de bloqueos y prerrequisitos (puro, sin dependencias de servidor).
 * Se ejecuta en el navegador para pintar el temario y en el servidor para
 * validar cada acción (nunca se confía en el cliente).
 */
import type { Tipo } from "./utils";

export interface ItemLite {
  id: number;
  leccionId: number;
  title: string;
  tipoContenido: Tipo;
  duracionMin: number;
  orden: number;
  /** Trabajo aplicado: pide subir un archivo. Siempre está abierto y no frena el avance (tiene su propia fecha). */
  pideEntrega: boolean;
}

export interface LeccionLite {
  id: number;
  subgrupo: string;
  title: string;
  orden: number;
  items: ItemLite[];
}

export interface ModuloLite {
  id: number;
  bloqueoSecuencial: boolean;
  leccionesReqDesafio: number;
  lecciones: LeccionLite[];
}

export interface ProgresoLite {
  itemId: number;
  completado: boolean;
  puntajeActividad: number | null;
  fechaCompletado: string | null;
}

export type MotivoBloqueo =
  | { tipo: "secuencial"; previo: ItemLite }
  | { tipo: "desafio"; requeridas: number; aprobadas: number };

export interface EstadoModulo {
  lecciones: LeccionLite[];
  itemsOrdenados: ItemLite[];
  completados: Set<number>;
  totalItems: number;
  totalCompletados: number;
  leccionFinalId: number | null;
  desafio: { activo: boolean; requeridas: number; aprobadas: number; abierto: boolean };
  bloqueos: Map<number, MotivoBloqueo | null>;
  statsLeccion: Map<number, { completados: number; total: number }>;
}

/** Orden cronológico estricto: leccion.orden * 100 + item.orden (con desempate por id). */
export function ordenarLecciones<T extends LeccionLite>(lecciones: T[]): T[] {
  return [...lecciones]
    .sort((a, b) => a.orden - b.orden || a.id - b.id)
    .map((l) => ({ ...l, items: [...l.items].sort((a, b) => a.orden - b.orden || a.id - b.id) }));
}

export function claveOrden(leccionOrden: number, itemOrden: number) {
  return leccionOrden * 100 + itemOrden;
}

export function calcularEstado(modulo: ModuloLite, progresos: ProgresoLite[]): EstadoModulo {
  const lecciones = ordenarLecciones(modulo.lecciones);
  const itemsOrdenados = lecciones.flatMap((l) => l.items);
  const completados = new Set(progresos.filter((p) => p.completado).map((p) => p.itemId));

  const statsLeccion = new Map<number, { completados: number; total: number }>();
  for (const l of lecciones) {
    statsLeccion.set(l.id, {
      total: l.items.length,
      completados: l.items.filter((i) => completados.has(i.id)).length,
    });
  }

  // Compuerta de Desafío Final: la última lección exige N lecciones previas aprobadas.
  const leccionFinal = lecciones.length > 1 ? lecciones[lecciones.length - 1] : null;
  const previas = leccionFinal ? lecciones.slice(0, -1) : [];
  const requeridas = Math.min(Math.max(modulo.leccionesReqDesafio, 0), previas.length);
  const aprobadas = previas.filter((l) => {
    // Los trabajos aplicados se entregan en su propia fecha: no cuentan para abrir el desafío.
    return l.items.length > 0 && l.items.every((i) => i.pideEntrega || completados.has(i.id));
  }).length;
  const desafioActivo = !!leccionFinal && requeridas > 0;
  const desafioAbierto = !desafioActivo || aprobadas >= requeridas;

  const bloqueos = new Map<number, MotivoBloqueo | null>();
  let previo: ItemLite | null = null;
  for (const item of itemsOrdenados) {
    const anterior: ItemLite | null = previo;
    if (!item.pideEntrega) previo = item;
    // Lo ya completado nunca se vuelve a bloquear (p. ej. si el docente inserta contenido nuevo).
    if (completados.has(item.id) || item.pideEntrega) bloqueos.set(item.id, null);
    else if (desafioActivo && !desafioAbierto && item.leccionId === leccionFinal!.id) {
      bloqueos.set(item.id, { tipo: "desafio", requeridas, aprobadas });
    } else if (modulo.bloqueoSecuencial && anterior && !completados.has(anterior.id)) {
      bloqueos.set(item.id, { tipo: "secuencial", previo: anterior });
    } else bloqueos.set(item.id, null);
  }

  return {
    lecciones,
    itemsOrdenados,
    completados,
    totalItems: itemsOrdenados.length,
    totalCompletados: itemsOrdenados.filter((i) => completados.has(i.id)).length,
    leccionFinalId: leccionFinal?.id ?? null,
    desafio: { activo: desafioActivo, requeridas, aprobadas, abierto: desafioAbierto },
    bloqueos,
    statsLeccion,
  };
}

export function mensajeBloqueo(m: MotivoBloqueo): string {
  if (m.tipo === "secuencial") return `Primero completa "${m.previo.title}" para desbloquear esta píldora.`;
  return `Desafío final bloqueado: completa ${m.requeridas} lecciones (llevas ${m.aprobadas}/${m.requeridas}).`;
}

/** Primer ítem pendiente y accesible, o el primero del módulo. Útil para "continuar donde quedé". */
export function itemInicial(estado: EstadoModulo): ItemLite | undefined {
  return (
    estado.itemsOrdenados.find((i) => !estado.completados.has(i.id) && !estado.bloqueos.get(i.id)) ??
    estado.itemsOrdenados[0]
  );
}

export function siguienteItem(estado: EstadoModulo, itemId: number): ItemLite | undefined {
  const idx = estado.itemsOrdenados.findIndex((i) => i.id === itemId);
  return idx >= 0 ? estado.itemsOrdenados[idx + 1] : undefined;
}
