import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { hrefCurso, hrefPanelDocente } from "@/lib/catalogo";
import { bootcampPorAnalizar, hoyEnChile, semanaVigente } from "@/lib/semanas";
import { getLeccionesSemana, getRegistro, getSemanas, haySemanas } from "@/server/queries/semanas";
import { accesoCurso, gestiona, puedeVer } from "@/server/services/permisos";
import { TuSemana } from "@/components/semana/tu-semana";

export const metadata: Metadata = { title: "Tu semana" };

/** /curso/semana?c=<slug>[&s=<número>]: qué hacer esta semana y el calendario completo del curso. */
export default async function SemanaPage({ searchParams }: { searchParams: Promise<{ c?: string; s?: string }> }) {
  const user = await requireUser();
  const { c, s } = await searchParams;
  if (!c) redirect("/cursos");

  const curso = await prisma.curso.findUnique({ where: { slug: c }, select: { id: true, slug: true, titulo: true, estado: true, semanasVisibles: true } });
  if (!curso) notFound();
  const acceso = await accesoCurso(user, curso.id);
  const gestor = gestiona(acceso);
  // Sin acceso o sin calendario publicado: la entrada del curso muestra el aviso que corresponda.
  if (!puedeVer(acceso, curso.estado) || !(await haySemanas(curso, gestor))) redirect(hrefCurso(curso.slug));

  const semanas = await getSemanas(curso.id);
  const hoy = hoyEnChile();
  const vigente = semanaVigente(semanas, hoy)!;
  const semana = semanas.find((x) => x.numero === Number(s)) ?? vigente;
  // El docente ve el formulario aunque el bootcamp todavía no ocurra (vista previa).
  const bootcamp = bootcampPorAnalizar(semanas, semana, gestor ? "9999-12-31" : hoy);
  const [lecciones, duda, datosAuto] = await Promise.all([
    getLeccionesSemana(curso.id, user.id, semana.leccionIds, { incluirBorradores: gestor }),
    getRegistro(semana.id, user.id, "Duda"),
    bootcamp && getRegistro(bootcamp.semana.id, user.id, "Autoanalisis"),
  ]);

  return (
    <TuSemana
      curso={curso}
      semanas={semanas}
      semana={semana}
      vigente={vigente.numero}
      hoy={hoy}
      lecciones={lecciones}
      duda={duda}
      autoanalisis={bootcamp && datosAuto && { semanaId: bootcamp.semana.id, titulo: bootcamp.titulo, datos: datosAuto }}
      gestor={gestor}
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
