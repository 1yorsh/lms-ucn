import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * Límite de intentos del login con correo y contraseña (contra la fuerza bruta):
 * tras MAX_FALLOS contraseñas incorrectas seguidas para un mismo correo, ese correo
 * queda bloqueado BLOQUEO_MIN minutos. Un login correcto borra el contador.
 *
 * Sólo aplica al login con contraseña. El login con el correo institucional (Microsoft)
 * lo protege Microsoft, así que esto no le afecta. Si algún día se quita el login con
 * contraseña, basta con borrar este archivo, sus dos llamadas en src/auth.ts y la tabla.
 */
export const MAX_FALLOS = 5;
export const BLOQUEO_MIN = 15;
const MINUTO = 60_000;

/** Minutos que faltan para desbloquear el correo, o 0 si puede intentar. */
export async function minutosBloqueado(correo: string, ahora = new Date()): Promise<number> {
  const r = await prisma.intentoLogin.findUnique({ where: { correo }, select: { bloqueadoHasta: true } });
  if (!r?.bloqueadoHasta || r.bloqueadoHasta <= ahora) return 0;
  return Math.ceil((r.bloqueadoHasta.getTime() - ahora.getTime()) / MINUTO);
}

/** Suma un fallo. Devuelve true si con este fallo el correo quedó bloqueado. */
export async function registrarFallo(correo: string, ahora = new Date()): Promise<boolean> {
  const previo = await prisma.intentoLogin.findUnique({ where: { correo } });
  // Los fallos viejos (de hace más que el bloqueo) no cuentan: se empieza de nuevo.
  const vigente = previo && ahora.getTime() - previo.updatedAt.getTime() < BLOQUEO_MIN * MINUTO;
  const fallos = (vigente ? previo.fallos : 0) + 1;
  const bloquear = fallos >= MAX_FALLOS;
  await prisma.intentoLogin.upsert({
    where: { correo },
    create: { correo, fallos, bloqueadoHasta: bloquear ? new Date(ahora.getTime() + BLOQUEO_MIN * MINUTO) : null },
    update: { fallos: bloquear ? 0 : fallos, bloqueadoHasta: bloquear ? new Date(ahora.getTime() + BLOQUEO_MIN * MINUTO) : null },
  });
  return bloquear;
}

/** Login correcto: se olvida el contador de ese correo. */
export async function limpiarFallos(correo: string) {
  await prisma.intentoLogin.deleteMany({ where: { correo } });
}
