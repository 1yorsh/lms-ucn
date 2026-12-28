import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { hrefPanelDocente } from "@/lib/catalogo";
import { getIntroCurso } from "@/server/queries/intro";
import { accesoCurso, gestiona, puedeVer } from "@/server/services/permisos";
import { fechaLarga, hrefSemana } from "@/lib/semanas";
import { getSemanas, haySemanas } from "@/server/queries/semanas";
import { PortadaCurso } from "@/components/intro/portada-curso";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ c?: string }> }): Promise<Metadata> {
  const { c } = await searchParams;
  const curso = c ? await prisma.curso.findUnique({ where: { slug: c }, select: { titulo: true } }) : null;
  return { title: curso ? `Introducción · ${curso.titulo}` : "Introducción al curso" };
}

/** /curso/introduccion?c=<slug>: portada del curso con video de bienvenida, aprendizajes y ruta de módulos. */
export default async function IntroduccionPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const user = await requireUser();
  const { c } = await searchParams;
  if (!c) redirect("/cursos");

  const curso = await prisma.curso.findUnique({ where: { slug: c }, select: { id: true, slug: true, titulo: true, estado: true, semanasVisibles: true } });
  if (!curso) notFound();

  const acceso = await accesoCurso(user, curso.id);
  if (!puedeVer(acceso, curso.estado)) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="text-xl font-bold">No tienes acceso a {curso.titulo}</h1>
        <p className="max-w-sm text-sm text-muted">Para entrar, tu docente o la administración debe inscribirte en este curso.</p>
        <Link href="/cursos" className="text-sm font-semibold text-brand hover:underline">Volver a mis cursos</Link>
      </main>
    );
  }

  const gestor = gestiona(acceso);
  const [data, conSemanas] = await Promise.all([getIntroCurso(curso.id, user.id, { incluirBorradores: gestor }), haySemanas(curso, gestor)]);
  if (!data) notFound();
  const clase = conSemanas ? (await getSemanas(curso.id)).flatMap((s) => s.eventos).find((e) => e.tipo === "clase") : null;

  return (
    <PortadaCurso
      data={data}
      gestor={gestor}
      diaClase={clase ? fechaLarga(clase.fecha).split(" ")[0] : null}
      hrefSemana={conSemanas ? hrefSemana(curso.slug) : null}
      usuario={{
        nombre: user.name ?? user.email ?? "Usuario",
        correo: user.email ?? "",
        imagen: user.image ?? null,
        panelDocente: gestor ? hrefPanelDocente(curso.slug) : null,
        esAdmin: user.rol === "ADMIN",
      }}
    />
  );
}
