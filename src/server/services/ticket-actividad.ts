import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * "Ticket" de una actividad interactiva: el servidor lo firma cuando el estudiante abre el
 * simulador, y lo exige cuando llega el puntaje. Así un puntaje sólo se acepta si la
 * actividad se abrió de verdad en el LMS, hace un tiempo razonable, y por esa misma persona.
 */
export const MIN_SEGUNDOS = 30;
const MAX_HORAS = 12;

function secreto() {
  const s = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  if (!s) throw new Error("Falta AUTH_SECRET en el servidor.");
  return s;
}

const firmar = (usuarioId: string, itemId: number, emitido: number) =>
  createHmac("sha256", secreto()).update(`actividad:${usuarioId}:${itemId}:${emitido}`).digest("base64url");

export function emitirTicket(usuarioId: string, itemId: number, ahora = Date.now()) {
  return `${ahora}.${firmar(usuarioId, itemId, ahora)}`;
}

/** Lanza un Error legible si el ticket no sirve para registrar el puntaje. */
export function verificarTicket(ticket: string | undefined | null, usuarioId: string, itemId: number, ahora = Date.now()) {
  const [t, firma] = (ticket ?? "").split(".");
  const emitido = Number(t);
  if (!firma || !Number.isSafeInteger(emitido)) throw new Error("Abre la actividad desde el curso para que tu nota quede registrada.");
  const esperada = Buffer.from(firmar(usuarioId, itemId, emitido));
  const recibida = Buffer.from(firma);
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) {
    throw new Error("Abre la actividad desde el curso para que tu nota quede registrada.");
  }
  const segundos = (ahora - emitido) / 1000;
  if (segundos < MIN_SEGUNDOS) throw new Error("La actividad se terminó demasiado rápido para registrar la nota. Hazla con calma e inténtalo de nuevo.");
  if (segundos > MAX_HORAS * 3600) throw new Error("La actividad lleva mucho tiempo abierta. Recarga la página y hazla de nuevo.");
}
