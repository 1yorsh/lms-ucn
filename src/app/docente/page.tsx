import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, GraduationCap } from "lucide-react";
import { requireDocentePage } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { ESTADO_CURSO_LABEL, hrefPanelDocente } from "@/lib/catalogo";
import { getAnaliticaModulo, getArbolConstructor, getNotasPlataforma } from "@/server/queries/docente";
import { getModulos } from "@/server/queries/curso";
import { getInscritos } from "@/server/queries/admin";
import { accesoCurso, cursosGestionados, gestiona } from "@/server/services/permisos";
import { DocenteHeader, type TabDocente } from "@/components/docente/docente-header";
import { Seguimiento } from "@/components/docente/seguimiento";
import { Constructor } from "@/components/docente/constructor";
import { EditorIntro } from "@/components/docente/editor-intro";
import { EditorCalendario } from "@/components/docente/editor-calendario";
import { getCalendarioEditor, getRegistrosCurso } from "@/server/queries/semanas";
import { getIntroEditor } from "@/server/queries/intro";
import { contarPendientes, getPreguntasCurso } from "@/server/queries/preguntas";
import { NotasPlataformaPanel } from "@/components/docente/notas-plataforma";
import { RegistrosSemanaPanel } from "@/components/docente/registros-semana";
import { PreguntasCurso } from "@/components/docente/preguntas-curso";
import { getTutoriales } from "@/server/queries/tutoriales";
import { hrefIntro } from "@/lib/intro";
import { GestionInscritos } from "@/components/admin/gestion-inscritos";
import { EstadoBadge } from "@/components/ui/badge";
import { PanelEntregas } from "@/components/docente/entregas";
import { getEntregasHito, getHitosCurso } from "@/server/queries/entregas";
import { Logo } from "@/components/ui/logo";
import { cn, etiquetaModulo } from "@/lib/utils";

export const metadata: Metadata = { title: "Panel Docente" };

export default async function DocentePage({ searchParams }: { searchParams: Promise<{ curso?: string; tab?: string; modulo?: string; hito?: string; semana?: string; vista?: string }> }) {
  const user = await requireDocentePage();
  const params = await searchParams;
  const tab: TabDocente = (["entregas", "constructor", "estudiantes", "introduccion", "preguntas", "calendario"] as const).find((t) => t === params.tab) ?? "seguimiento";

  const mios = await cursosGestionados(user);
  if (!params.curso) {
    if (mios.length === 1) redirect(`${hrefPanelDocente(mios[0].slug)}${params.tab ? `&tab=${tab}` : ""}`);
    return <ElegirCurso cursos={mios} tab={params.tab ? tab : null} />;
  }

  const curso = await prisma.curso.findUnique({ where: { slug: params.curso } });
  if (!curso || !gestiona(await accesoCurso(user, curso.id))) redirect("/docente");
  const [pendientes, tutoriales] = await Promise.all([contarPendientes(curso.id), getTutoriales()]);
  const header = (
    <DocenteHeader
      tab={tab}
      curso={curso}
      variosCursos={mios.length > 1}
      pendientes={pendientes}
      tutoriales={tutoriales.filter((t) => t.tab === tab && t.grupo !== "inicio")}
    />
  );

  if (tab === "preguntas") {
    const [{ pendientes, respondidas }, registros] = await Promise.all([getPreguntasCurso(curso.id, user.id), getRegistrosCurso(curso.id)]);
    return (
      <div className="flex min-h-dvh flex-col">
        {header}
        <RegistrosSemanaPanel semanas={registros} />
        <PreguntasCurso pendientes={pendientes} respondidas={respondidas} />
      </div>
    );
  }

  if (tab === "constructor") {
    const arbol = await getArbolConstructor(curso.id);
    return (
      <div className="flex min-h-dvh flex-col">
        {header}
        <Constructor cursoId={curso.id} arbol={arbol} moduloInicial={Number(params.modulo) || null} />
      </div>
    );
  }

  if (tab === "entregas") {
    const hitos = await getHitosCurso(curso.id);
    const hito = hitos.find((h) => h.itemId === Number(params.hito)) ?? hitos[0] ?? null;
    const filas = hito ? await getEntregasHito(curso.id, hito.itemId) : [];
    return (
      <div className="flex min-h-dvh flex-col">
        {header}
        <PanelEntregas key={hito?.itemId ?? 0} base={hrefPanelDocente(curso.slug)} hitos={hitos} hito={hito} filas={filas} />
      </div>
    );
  }

  if (tab === "introduccion") {
    const datos = await getIntroEditor(curso.id);
    return (
      <div className="flex min-h-dvh flex-col">
        {header}
        <EditorIntro datos={datos} curso={{ id: curso.id, titulo: curso.titulo }} hrefVista={hrefIntro(curso.slug)} />
      </div>
    );
  }

  if (tab === "calendario") {
    const datos = await getCalendarioEditor(curso.id);
    return (
      <div className="flex min-h-dvh flex-col">
        {header}
        <EditorCalendario datos={datos} curso={{ id: curso.id, slug: curso.slug }} semanaInicial={Number(params.semana) || null} />
      </div>
    );
  }

  if (tab === "estudiantes") {
    const { docentes, estudiantes } = await getInscritos(curso.id);
    return (
      <div className="flex min-h-dvh flex-col">
        {header}
        <main className="mx-auto grid w-full max-w-[1400px] flex-1 gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <GestionInscritos cursoId={curso.id} rol="ESTUDIANTE" personas={estudiantes} />
          <GestionInscritos cursoId={curso.id} rol="DOCENTE" personas={docentes} editable={user.rol === "ADMIN"} />
        </main>
      </div>
    );
  }

  const modulos = await getModulos(curso.id, { incluirBorradores: true });
  const moduloId = modulos.find((m) => m.id === Number(params.modulo))?.id ?? modulos[0]?.id;
  const notas = params.vista === "notas" ? await getNotasPlataforma(curso.id) : null;
  const analitica = moduloId && !notas ? await getAnaliticaModulo(moduloId) : null;
  const base = hrefPanelDocente(curso.slug);

  return (
    <div className="flex min-h-dvh flex-col">
      {header}
      <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-6 p-4 sm:p-6">
        <nav className="scrollbar-thin flex gap-2 overflow-x-auto pb-1" aria-label="Filtrar por módulo">
          {modulos.length > 0 && (
            <Link
              href={`${base}&tab=seguimiento&vista=notas`}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors",
                notas ? "border-brand bg-brand text-white shadow-sm" : "border-line bg-white text-ink hover:border-brand/40",
              )}
            >
              <GraduationCap className="size-4" aria-hidden /> Nota de la plataforma
            </Link>
          )}
          {modulos.map((m) => {
            const activo = !notas && m.id === moduloId;
            return (
              <Link
                key={m.id}
                href={`${base}&tab=seguimiento&modulo=${m.id}`}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors",
                  activo ? "border-brand bg-brand text-white shadow-sm" : "border-line bg-white text-ink hover:border-brand/40",
                )}
              >
                <span className="max-w-[260px] truncate">{etiquetaModulo(m.codigo, m.orden)} • {m.title}</span>
                <EstadoBadge estado={m.estado} className={activo ? "bg-white/20 text-white" : undefined} />
              </Link>
            );
          })}
        </nav>
        {notas ? (
          <NotasPlataformaPanel data={notas} curso={curso.slug} />
        ) : analitica ? (
          <Seguimiento key={analitica.modulo.id} data={analitica} />
        ) : (
          <p className="rounded-xl border border-line bg-white p-10 text-center text-muted">
            No hay módulos creados.{" "}
            <Link href={`${base}&tab=constructor`} className="font-semibold text-brand hover:underline">Comienza en el Constructor de Módulos.</Link>
          </p>
        )}
      </main>
    </div>
  );
}

function ElegirCurso({ cursos, tab }: { tab: TabDocente | null; cursos: { id: number; slug: string; titulo: string; estado: keyof typeof ESTADO_CURSO_LABEL; semestre: number }[] }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/cursos"><Logo /></Link>
          <h1 className="text-lg font-bold">Panel Docente</h1>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 p-4 sm:p-6">
        <h2 className="text-xl font-bold">Elige un curso</h2>
        <ul className="mt-4 divide-y divide-line overflow-hidden rounded-card border border-line bg-white">
          {cursos.map((c) => (
            <li key={c.id}>
              <Link href={`${hrefPanelDocente(c.slug)}${tab ? `&tab=${tab}` : ""}`} className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50">
                <span className="flex-1">
                  <span className="block font-semibold">{c.titulo}</span>
                  <span className="text-xs text-muted">{c.semestre}.º semestre · {ESTADO_CURSO_LABEL[c.estado]}</span>
                </span>
                <ChevronRight className="size-5 text-muted" />
              </Link>
            </li>
          ))}
          {cursos.length === 0 && <li className="p-10 text-center text-muted">Aún no tienes cursos asignados. Pide al administrador que te asigne uno.</li>}
        </ul>
        <Link href="/cursos" className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">Volver a mis cursos</Link>
      </main>
    </div>
  );
}
