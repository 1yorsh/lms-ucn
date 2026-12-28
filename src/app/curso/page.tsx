import type { Metadata } from "next";
import { BookX, Lock } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { hrefPanelDocente } from "@/lib/catalogo";
import { getCompletadosRecientes, getModuloCurso, getModulos, getProgresoModulo } from "@/server/queries/curso";
import { accesoCurso, gestiona, puedeVer } from "@/server/services/permisos";
import { hrefSemana } from "@/lib/semanas";
import { haySemanas } from "@/server/queries/semanas";
import { CourseShell } from "@/components/curso/course-shell";
import { hrefIntro, introConContenido } from "@/lib/intro";

export const metadata: Metadata = { title: "Mi curso" };

/**
 * /curso?c=<slug>            → entrada al curso: siempre pasa primero por la introducción (si está activada y tiene contenido)
 * /curso?modulo=<id>         → el curso se deduce del módulo (enlaces del temario y del constructor)
 */
export default async function CursoPage({ searchParams }: { searchParams: Promise<{ c?: string; modulo?: string; item?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const solicitado = Number(params.modulo) || undefined;

  const curso = params.c
    ? await prisma.curso.findUnique({ where: { slug: params.c } })
    : solicitado
      ? (await prisma.modulo.findUnique({ where: { id: solicitado }, select: { curso: true } }))?.curso ?? null
      : null;
  if (!curso) {
    if (!params.c && !solicitado) redirect("/cursos");
    notFound();
  }

  const acceso = await accesoCurso(user, curso.id);
  if (!puedeVer(acceso, curso.estado)) {
    return (
      <Aviso icono={<Lock className="size-10 text-muted" />} titulo={`No tienes acceso a ${curso.titulo}`}>
        {acceso === "ESTUDIANTE"
          ? "Estás inscrito, pero el curso aún no está abierto."
          : "Para entrar, tu docente o la administración debe inscribirte en este curso."}
      </Aviso>
    );
  }
  const esGestor = gestiona(acceso);
  const panel = esGestor ? hrefPanelDocente(curso.slug) : null;

  // Toda entrada al curso (estudiantes y docentes, en cada visita) parte por la introducción.
  // Los enlaces a un módulo concreto (?modulo=) van directo: son los que usa la propia portada para continuar.
  const hayIntro = introConContenido(curso);
  if (!solicitado && hayIntro && curso.introObligatoria) {
    redirect(hrefIntro(curso.slug));
  }

  const modulos = await getModulos(curso.id); // sólo publicados en el selector
  let modulo = solicitado ? await getModuloCurso(solicitado, { incluirBorradores: esGestor, cursoId: curso.id }) : null;
  if (!modulo && modulos[0]) modulo = await getModuloCurso(modulos[0].id);

  if (!modulo) {
    return (
      <Aviso icono={<BookX className="size-10 text-muted" />} titulo="Aún no hay módulos publicados">
        Cuando el equipo docente publique un módulo de {curso.titulo}, aparecerá aquí.
        {panel && (
          <Link href={`${panel}&tab=constructor`} className="mt-3 block text-sm font-semibold text-brand hover:underline">
            Ir al Constructor de Módulos
          </Link>
        )}
      </Aviso>
    );
  }

  const [progresos, recientes, conSemanas] = await Promise.all([
    getProgresoModulo(user.id, modulo.id),
    getCompletadosRecientes(user.id),
    haySemanas(curso, esGestor),
  ]);

  return (
    <CourseShell
      key={modulo.id}
      modulo={modulo}
      modulos={modulos}
      progresosIniciales={progresos}
      recientesIniciales={recientes}
      itemSolicitado={Number(params.item) || null}
      intro={hayIntro || esGestor ? { href: hrefIntro(curso.slug), conVideo: !!curso.introVideoUrl } : null}
      hrefSemana={conSemanas ? hrefSemana(curso.slug) : null}
      usuario={{
        id: user.id,
        nombre: user.name ?? user.email ?? "Usuario",
        correo: user.email ?? "",
        imagen: user.image ?? null,
        panelDocente: panel,
        esAdmin: user.rol === "ADMIN",
      }}
    />
  );
}

function Aviso({ icono, titulo, children }: { icono: React.ReactNode; titulo: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      {icono}
      <h1 className="text-xl font-bold">{titulo}</h1>
      <div className="max-w-sm text-sm text-muted">{children}</div>
      <Link href="/cursos" className="text-sm font-semibold text-brand hover:underline">Volver a mis cursos</Link>
    </main>
  );
}
