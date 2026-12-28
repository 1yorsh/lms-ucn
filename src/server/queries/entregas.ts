import "server-only";
import type { Entrega } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { parseRubrica } from "@/lib/archivos";
import { etiquetaModulo } from "@/lib/utils";
import type { EntregaVista, FilaEntregaDocente, HitoDocente, PuntajeCriterio } from "../types";

function parsePuntajes(json: unknown): PuntajeCriterio[] | null {
  if (!Array.isArray(json)) return null;
  return json
    .filter((p): p is PuntajeCriterio => !!p && typeof p === "object" && typeof p.criterio === "string")
    .map((p) => ({ criterio: p.criterio, puntos: Number(p.puntos) || 0, max: Number(p.max) || 0 }));
}

/** Convierte una fila de la BD en lo que ve la pantalla. `conCorreccion` = false oculta la nota a medio corregir. */
export function aVista(e: Entrega, fechaLimite: Date | null, conCorreccion = true, subidaPor: string | null = null): EntregaVista {
  const mostrar = conCorreccion || e.estado !== "Enviada";
  return {
    id: e.id,
    estado: e.estado,
    archivoNombre: e.archivoNombre,
    archivoBytes: e.archivoBytes,
    href: `/api/entregas/${e.id}/archivo`,
    equipo: e.equipo,
    subidaPor,
    integrantes: e.integrantes,
    comentarioEstudiante: e.comentarioEstudiante,
    version: e.version,
    enviadaAt: e.enviadaAt.toISOString(),
    atrasada: !!fechaLimite && e.enviadaAt > fechaLimite,
    puntajes: mostrar ? parsePuntajes(e.rubricaJson) : null,
    nota: mostrar ? e.nota : null,
    comentarioDocente: mostrar ? e.comentarioDocente : null,
    corregidaAt: mostrar ? (e.corregidaAt?.toISOString() ?? null) : null,
  };
}

/** Píldoras del curso que piden entrega, en el orden del curso, con conteos. */
export async function getHitosCurso(cursoId: number): Promise<HitoDocente[]> {
  const items = await prisma.itemContenido.findMany({
    where: { pideEntrega: true, modulo: { cursoId } },
    include: {
      modulo: { select: { codigo: true, orden: true } },
      leccion: { select: { orden: true } },
      entregas: { select: { estado: true } },
    },
  });
  return items
    .sort((a, b) => a.modulo.orden - b.modulo.orden || a.leccion.orden - b.leccion.orden || a.orden - b.orden)
    .map((i) => ({
      itemId: i.id,
      title: i.title,
      modulo: etiquetaModulo(i.modulo.codigo, i.modulo.orden),
      fechaLimite: i.fechaLimite?.toISOString() ?? null,
      rubrica: parseRubrica(i.rubricaJson),
      enviadas: i.entregas.length,
      corregidas: i.entregas.filter((e) => e.estado !== "Enviada").length, // corregidas o devueltas para nueva versión
    }));
}

/** Estudiantes inscritos del curso con su entrega (o null) para una píldora. */
export async function getEntregasHito(cursoId: number, itemId: number): Promise<FilaEntregaDocente[]> {
  const [item, inscritos] = await Promise.all([
    prisma.itemContenido.findFirst({ where: { id: itemId, modulo: { cursoId } }, include: { entregas: { include: { usuario: { select: { nombre: true } } } } } }),
    prisma.inscripcion.findMany({
      where: { cursoId, rol: "ESTUDIANTE" },
      select: { usuario: { select: { id: true, nombre: true, correo: true } } },
    }),
  ]);
  if (!item) return [];
  const porUsuario = new Map(item.entregas.map((e) => [e.usuarioId, e]));
  const filas: FilaEntregaDocente[] = inscritos.map(({ usuario: u }) => {
    const e = porUsuario.get(u.id);
    porUsuario.delete(u.id);
    const autor = e ? undefined : item.entregas.find((x) => x.integrantes.includes(u.id))?.usuario.nombre;
    return { usuarioId: u.id, nombre: u.nombre, correo: u.correo, entrega: e ? aVista(e, item.fechaLimite) : null, enEquipoDe: autor ?? null };
  });
  // Entregas de personas que ya no están inscritas (p. ej. docentes probando): se muestran igual.
  if (porUsuario.size) {
    const otros = await prisma.usuario.findMany({ where: { id: { in: [...porUsuario.keys()] } }, select: { id: true, nombre: true, correo: true } });
    for (const u of otros) filas.push({ usuarioId: u.id, nombre: u.nombre, correo: u.correo, entrega: aVista(porUsuario.get(u.id)!, item.fechaLimite), enEquipoDe: null });
  }
  const orden = (f: FilaEntregaDocente) => (f.entrega?.estado === "Enviada" ? 0 : f.entrega ? 1 : 2);
  return filas.sort((a, b) => orden(a) - orden(b) || a.nombre.localeCompare(b.nombre, "es"));
}
