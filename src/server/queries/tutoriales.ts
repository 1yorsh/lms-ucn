import "server-only";
import { prisma } from "@/lib/prisma";
import { TUTORIALES } from "@/lib/tutoriales";

/** Slugs de los tutoriales vigentes que el docente ya vio. */
export async function getTutorialesVistos(usuarioId: string): Promise<Set<string>> {
  const filas = await prisma.tutorialVisto.findMany({ where: { usuarioId, slug: { in: TUTORIALES.map((t) => t.slug) } }, select: { slug: true } });
  return new Set(filas.map((f) => f.slug));
}
