import Link from "next/link";
import { ArrowLeft, BarChart3, Blocks, CalendarDays, Clapperboard, Inbox, MessagesSquare, Repeat, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { hrefCurso, hrefPanelDocente } from "@/lib/catalogo";
import type { Tutorial } from "@/lib/tutoriales";
import { AyudaPestana } from "@/components/desarrollo/ayuda-pestana";
import { Logo } from "@/components/ui/logo";

export type TabDocente = "seguimiento" | "entregas" | "preguntas" | "introduccion" | "calendario" | "constructor" | "estudiantes";

export function DocenteHeader({
  tab,
  curso,
  variosCursos,
  pendientes = 0,
  tutoriales,
}: {
  tab: TabDocente;
  curso: { slug: string; titulo: string };
  variosCursos: boolean;
  /** Preguntas de estudiantes sin respuesta del docente. */
  pendientes?: number;
  /** Tutoriales de esta pestaña, para la franja de ayuda. */
  tutoriales: Tutorial[];
}) {
  const base = hrefPanelDocente(curso.slug);
  const tabs = [
    { id: "seguimiento", label: "Seguimiento Alumnos", icon: BarChart3 },
    { id: "entregas", label: "Entregas", icon: Inbox },
    { id: "preguntas", label: "Preguntas", icon: MessagesSquare },
    { id: "introduccion", label: "Introducción", icon: Clapperboard },
    { id: "calendario", label: "Calendario", icon: CalendarDays },
    { id: "constructor", label: "Constructor de Módulos", icon: Blocks },
    { id: "estudiantes", label: "Estudiantes", icon: Users },
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/cursos" className="flex items-center gap-3" title="Volver a mis cursos">
          <Logo />
          <span className="h-7 w-px bg-line" aria-hidden />
        </Link>
        <Link href={hrefCurso(curso.slug)} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-3.5 text-sm font-semibold hover:bg-slate-50">
          <ArrowLeft className="size-4" /> Vista Alumno
        </Link>
        <div className="mr-auto min-w-0">
          <p className="text-xs font-semibold text-muted">Panel Docente</p>
          <h1 className="flex items-center gap-2 truncate text-lg font-bold sm:text-xl">
            {curso.titulo}
            {variosCursos && (
              <Link href="/docente" className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline" title="Cambiar de curso">
                <Repeat className="size-3.5" /> Cambiar
              </Link>
            )}
          </h1>
        </div>
        <nav className="scrollbar-thin flex max-w-full gap-2 overflow-x-auto" aria-label="Secciones del panel">
          {tabs.map((t) => (
            <Link
              key={t.id}
              href={`${base}&tab=${t.id}`}
              aria-current={tab === t.id ? "page" : undefined}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition-colors",
                tab === t.id ? "bg-brand text-white shadow-sm" : "border border-line bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              <t.icon className="size-4" /> <span className="sr-only xl:not-sr-only">{t.label}</span>
              {t.id === "preguntas" && pendientes > 0 && (
                <span
                  className={cn("rounded-full px-1.5 text-[11px] leading-5 font-bold", tab === t.id ? "bg-white text-brand" : "bg-danger text-white")}
                  title={`${pendientes} pregunta${pendientes === 1 ? "" : "s"} sin responder`}
                >
                  {pendientes}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>
      <AyudaPestana tutoriales={tutoriales} />
    </header>
  );
}
