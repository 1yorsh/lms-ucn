import "server-only";
import { prisma } from "@/lib/prisma";
import { IDS_GRUPO, IDS_TAB, type Tutorial } from "@/lib/tutoriales";

/** Tutoriales ordenados por grupo y posición. Los escondidos sólo los pide el administrador. */
export async function getTutoriales({ incluirEscondidos = false } = {}): Promise<Tutorial[]> {
  const filas = await prisma.tutorial.findMany({
    where: incluirEscondidos ? {} : { visible: true },
    orderBy: [{ orden: "asc" }, { id: "asc" }],
  });
  return filas
    .map((f) => ({
      ...f,
      grupo: IDS_GRUPO.find((g) => g === f.grupo) ?? "crear",
      tab: IDS_TAB.find((t) => t === f.tab) ?? "seguimiento",
    }))
    .sort((a, b) => IDS_GRUPO.indexOf(a.grupo) - IDS_GRUPO.indexOf(b.grupo));
}

/** Slugs de los tutoriales que el docente ya vio. */
export async function getTutorialesVistos(usuarioId: string): Promise<Set<string>> {
  const filas = await prisma.tutorialVisto.findMany({ where: { usuarioId }, select: { slug: true } });
  return new Set(filas.map((f) => f.slug));
}
