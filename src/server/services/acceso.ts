import "server-only";
import { prisma } from "@/lib/prisma";
import { calcularEstado, mensajeBloqueo } from "@/lib/progress-engine";
import { accesoCurso, gestiona, puedeVer } from "./permisos";

/**
 * Carga una píldora con su módulo y el progreso del estudiante, y aplica el
 * motor de bloqueos en el servidor. Lanza un Error legible si no hay acceso.
 */
export async function verificarAcceso(usuario: { id: string; rol: string }, itemId: number) {
  const item = await prisma.itemContenido.findUnique({
    where: { id: itemId },
    include: {
      modulo: {
        include: {
          curso: { select: { id: true, estado: true } }, lecciones: { include: { items: { select: { id: true, leccionId: true, title: true, tipoContenido: true, duracionMin: true, orden: true, pideEntrega: true } } } } },
      },
    },
  });
  if (!item) throw new Error("La píldora no existe o fue eliminada.");
  const acceso = await accesoCurso(usuario, item.modulo.curso.id);
  if (!puedeVer(acceso, item.modulo.curso.estado)) throw new Error("No estás inscrito en este curso o aún no está abierto.");
  if (item.modulo.estado !== "Publicado" && !gestiona(acceso)) {
    throw new Error("Este módulo aún no está publicado.");
  }

  const progresos = await prisma.progresoEstudiante.findMany({
    where: { usuarioId: usuario.id, moduloId: item.moduloId },
    select: { itemId: true, completado: true, puntajeActividad: true, fechaCompletado: true },
  });
  const estado = calcularEstado(
    item.modulo,
    progresos.map((p) => ({ ...p, fechaCompletado: p.fechaCompletado?.toISOString() ?? null })),
  );
  const bloqueo = estado.bloqueos.get(item.id);
  if (bloqueo) throw new Error(mensajeBloqueo(bloqueo));

  const previo = progresos.find((p) => p.itemId === item.id);
  return { item, previo };
}
