import Link from "next/link";
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Coffee, EyeOff, Lock, PencilLine } from "lucide-react";
import { MenuUsuario, type UsuarioHeader } from "@/components/curso/course-header";
import { Logo } from "@/components/ui/logo";
import { ProgressBar } from "@/components/ui/progress-bar";
import { hrefCurso } from "@/lib/catalogo";
import { formatDuracion } from "@/lib/intro";
import { EVENTO_LABEL, fechaCorta, fechaLarga, hrefSemana, rangoFechas, sumarDias, type EventoSemana, type TipoEvento } from "@/lib/semanas";
import { cn, etiquetaModulo, pct } from "@/lib/utils";
import type { LeccionSemana, SemanaVista } from "@/server/queries/semanas";
import { Registro } from "./registro";

const TONO: Record<TipoEvento, string> = {
  clase: "bg-brand-soft text-brand",
  ayudantia: "bg-teal-50 text-teal-800",
  simulacion: "bg-violet-50 text-violet-800",
  bootcamp: "bg-amber-100 text-amber-900",
  entrega: "bg-danger-soft text-red-800",
  feriado: "bg-slate-100 text-slate-600",
};
/** Encuentros con docente o ayudante. */
const PRESENCIAL: TipoEvento[] = ["clase", "ayudantia", "simulacion"];

interface Props {
  curso: { slug: string; titulo: string; semanasVisibles: boolean };
  semanas: SemanaVista[];
  semana: SemanaVista;
  /** Número de la semana que corresponde a hoy. */
  vigente: number;
  hoy: string;
  lecciones: LeccionSemana[];
  /** Dudas ya anotadas para el próximo encuentro. */
  duda: Record<string, string>;
  /** Bootcamp sobre el que toca reflexionar, con lo ya escrito. */
  autoanalisis: { semanaId: number; titulo: string; datos: Record<string, string> } | null;
  gestor: boolean;
  usuario: UsuarioHeader;
}

export function TuSemana({ curso, semanas, semana, vigente, hoy, lecciones, duda, autoanalisis, gestor, usuario }: Props) {
  const i = semanas.indexOf(semana);
  const anterior = semanas[i - 1];
  const siguiente = semanas[i + 1];
  const autonomo = lecciones.length > 0 || semana.tareas.length > 0;
  const hayActividades = autonomo || semana.eventos.some((e) => e.tipo !== "feriado");
  // Próximo encuentro después de esta semana: ahí se resuelven las dudas de lo que se estudia ahora.
  const proxima = semanas.slice(i + 1).find((s) => s.eventos.some((e) => PRESENCIAL.includes(e.tipo)));
  const encuentro = proxima?.eventos.filter((e) => PRESENCIAL.includes(e.tipo)) ?? [];
  const porEmpezar = hoy < sumarDias(semanas[0].inicio, 1);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-3 px-4 sm:px-6">
          <Link href="/cursos" className="shrink-0" title="Volver a mis cursos"><Logo /></Link>
          <Link href={hrefCurso(curso.slug)} className="min-w-0 truncate text-sm font-semibold text-slate-600 hover:text-brand">{curso.titulo}</Link>
          <div className="ml-auto flex shrink-0 items-center gap-3">
            {usuario.panelDocente && (
              <Link href={`${usuario.panelDocente}&tab=calendario&semana=${semana.numero}`} className="inline-flex h-10 items-center gap-2 rounded-lg bg-ink px-3 text-sm font-semibold text-white hover:bg-slate-800 sm:px-4">
                <PencilLine className="size-4" aria-hidden /> <span className="sr-only sm:not-sr-only">Editar calendario</span>
              </Link>
            )}
            <MenuUsuario usuario={usuario} />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {gestor && !curso.semanasVisibles && (
          <p className="mb-6 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden /> Tus estudiantes aún no ven esta página. Puedes publicarla desde «Editar calendario».
          </p>
        )}

        {/* ===== Semana elegida ===== */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-brand">
              {semana.numero === vigente ? (porEmpezar ? "Tu primera semana" : "Tu semana") : `Semana ${semana.numero}`}
              {semana.ciclo && <span className="text-slate-600"> · {semana.ciclo}</span>}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">{semana.tema}</h1>
            <p className="mt-1.5 text-sm text-muted">
              Semana {semana.numero} de {semanas.length}, {rangoFechas(semana.inicio, sumarDias(semana.inicio, 5))}
            </p>
          </div>
          <nav className="flex items-center gap-2" aria-label="Cambiar de semana">
            <Paso href={anterior && hrefSemana(curso.slug, anterior.numero)} label="Semana anterior"><ChevronLeft className="size-5" aria-hidden /></Paso>
            {semana.numero !== vigente && (
              <Link href={hrefSemana(curso.slug)} className="inline-flex h-10 items-center rounded-lg border border-line bg-white px-4 text-sm font-semibold hover:bg-slate-50">Ir a hoy</Link>
            )}
            <Paso href={siguiente && hrefSemana(curso.slug, siguiente.numero)} label="Semana siguiente"><ChevronRight className="size-5" aria-hidden /></Paso>
          </nav>
        </div>

        {!hayActividades ? (
          <section className="mt-6 flex items-start gap-4 rounded-2xl border border-line bg-white p-6">
            <Coffee className="size-6 shrink-0 text-muted" aria-hidden />
            <div>
              <h2 className="font-bold">Esta semana no tienes clase ni trabajo del curso</h2>
              {encuentro[0] && <p className="mt-1 text-sm text-slate-600">Volvemos el {fechaLarga(encuentro[0].fecha)}.</p>}
              {semana.eventos.map((e) => <p key={e.fecha + e.titulo} className="mt-1 text-sm text-slate-600">Feriado: {e.titulo}, {fechaLarga(e.fecha)}.</p>)}
            </div>
          </section>
        ) : (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <section aria-labelledby="por-tu-cuenta" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
              <h2 id="por-tu-cuenta" className="text-lg font-bold">Por tu cuenta</h2>
              {autonomo ? (
                <>
                  <p className="text-sm text-muted">Del {fechaLarga(sumarDias(semana.inicio, 2))} al {fechaLarga(sumarDias(semana.inicio, 7))}</p>
                  {lecciones.length > 0 && <ul className="mt-5 space-y-3">{lecciones.map((l) => <Leccion key={l.id} l={l} />)}</ul>}
                  {semana.tareas.length > 0 && (
                    <>
                      <h3 className="mt-6 text-sm font-bold">Además</h3>
                      <ul className="mt-2 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-slate-700 marker:text-brand">
                        {semana.tareas.map((t) => <li key={t}>{t}</li>)}
                      </ul>
                    </>
                  )}
                </>
              ) : (
                <p className="mt-2 text-[15px] text-slate-700">Esta semana no hay lecciones nuevas.</p>
              )}
            </section>

            <div className="space-y-6">
              {semana.eventos.length > 0 && (
                <section aria-labelledby="fechas" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
                  <h2 id="fechas" className="text-lg font-bold">Fechas de esta semana</h2>
                  <Eventos eventos={semana.eventos} hoy={hoy} />
                </section>
              )}
              {autonomo && encuentro.length > 0 && (
                <section aria-labelledby="proximo" className="rounded-2xl bg-ink p-5 text-white sm:p-6">
                  <h2 id="proximo" className="text-lg font-bold">Llega con tus dudas</h2>
                  <p className="text-sm text-white/75">Próximo encuentro: {fechaLarga(encuentro[0].fecha)}</p>
                  <ul className="mt-4 space-y-3 text-[15px] leading-snug">
                    {encuentro.map((e) => (
                      <li key={e.tipo + e.titulo}>
                        <span className="block text-xs font-semibold text-amber-300">{EVENTO_LABEL[e.tipo]}</span>
                        {e.titulo}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 border-t border-white/15 pt-1">
                    <Registro key={`duda-${semana.id}`} semanaId={semana.id} tipo="Duda" inicial={duda} soloLectura={gestor} oscuro />
                    <p className="mt-3 text-xs text-white/75">Sólo la lee tu equipo docente, para preparar la clase.</p>
                  </div>
                </section>
              )}
            </div>
          </div>
        )}

        {autoanalisis && (
          <section aria-labelledby="autoanalisis" className="mt-6 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 id="autoanalisis" className="text-lg font-bold">Tu autoanálisis</h2>
            <p className="text-sm text-muted">{autoanalisis.titulo}. Escribe tu propia mirada; sólo la lee tu equipo docente.</p>
            <div className="max-w-3xl">
              <Registro key={`auto-${autoanalisis.semanaId}`} semanaId={autoanalisis.semanaId} tipo="Autoanalisis" inicial={autoanalisis.datos} soloLectura={gestor} />
            </div>
          </section>
        )}

        {/* ===== Semestre completo ===== */}
        <section aria-labelledby="calendario" className="mt-10">
          <h2 id="calendario" className="flex items-center gap-2 text-xl font-bold"><CalendarDays className="size-5 text-brand" aria-hidden /> Calendario del curso</h2>
          <ol className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {semanas.map((s) => (
              <li key={s.id}>
                <Link
                  href={hrefSemana(curso.slug, s.numero)}
                  aria-current={s.numero === semana.numero ? "true" : undefined}
                  className={cn(
                    "grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 gap-y-2 px-4 py-3 hover:bg-slate-50 sm:px-5 md:grid-cols-[2rem_11rem_minmax(0,1fr)_minmax(0,18rem)] md:items-center",
                    s.numero === semana.numero && "bg-brand-softer hover:bg-brand-softer",
                  )}
                >
                  <span className={cn("flex size-8 items-center justify-center rounded-full text-sm font-bold tabular-nums", s.numero === vigente ? "bg-brand text-white" : "bg-slate-100 text-slate-600")}>
                    {s.numero}
                    {s.numero === vigente && <span className="sr-only"> (semana actual)</span>}
                  </span>
                  <span className="text-sm text-muted max-md:self-center">{rangoFechas(s.inicio, sumarDias(s.inicio, 5))}</span>
                  <span className={cn("text-[15px] leading-snug max-md:col-start-2", s.ciclo ? "font-semibold" : "text-muted")}>
                    {s.tema}
                    {s.ciclo && <span className="block text-xs font-normal text-muted">{s.ciclo}</span>}
                  </span>
                  <span className="flex flex-wrap gap-1.5 max-md:col-start-2 md:justify-end">
                    {s.eventos.filter((e) => ["simulacion", "bootcamp", "entrega", "feriado"].includes(e.tipo)).map((e) => (
                      <span key={e.tipo + e.fecha} title={e.titulo} className={cn("rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap", TONO[e.tipo])}>
                        {EVENTO_LABEL[e.tipo]} {fechaCorta(e.fecha)}
                      </span>
                    ))}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}

function Paso({ href, label, children }: { href: string | undefined; label: string; children: React.ReactNode }) {
  const base = "inline-flex size-10 items-center justify-center rounded-lg border border-line bg-white";
  if (!href) return <span className={cn(base, "opacity-40")} aria-hidden>{children}</span>;
  return <Link href={href} aria-label={label} title={label} className={cn(base, "hover:bg-slate-50")}>{children}</Link>;
}

function Leccion({ l }: { l: LeccionSemana }) {
  const lista = l.total > 0 && l.completados === l.total;
  return (
    <li className="rounded-xl border border-line p-4">
      <p className="text-xs font-semibold text-muted">{etiquetaModulo(l.codigo)} · {l.modulo}</p>
      <h3 className="mt-0.5 font-bold leading-snug">{l.title}</h3>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="min-w-40 flex-1">
          <ProgressBar value={pct(l.completados, l.total)} tone={lista ? "success" : "brand"} className="h-1.5" label={`Avance en ${l.title}`} />
          <p className="mt-1.5 flex flex-wrap gap-x-3 text-xs text-slate-600">
            <span>{l.completados} de {l.total} píldoras</span>
            {l.minutos > 0 && <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden /> {formatDuracion(l.minutos)}</span>}
          </p>
        </div>
        <Link
          href={l.href}
          aria-label={`${l.bloqueada ? "Ir al módulo de" : lista ? "Repasar" : l.completados ? "Continuar" : "Comenzar"} ${l.title}`}
          className={cn(
            "inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold",
            lista || l.bloqueada ? "border border-line bg-white hover:bg-slate-50" : "bg-brand text-white hover:bg-brand-hover",
          )}
        >
          {lista && <Check className="size-4 text-success" strokeWidth={3} aria-hidden />}
          {l.bloqueada ? "Ir al módulo" : lista ? "Repasar" : l.completados ? "Continuar" : "Comenzar"}
          {!lista && <ArrowRight className="size-4" aria-hidden />}
        </Link>
      </div>
      {l.bloqueada && (
        <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-600">
          <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden /> Se abre cuando completes lo anterior del módulo.
        </p>
      )}
    </li>
  );
}

function Eventos({ eventos, hoy }: { eventos: EventoSemana[]; hoy: string }) {
  return (
    <ul className="mt-4 space-y-4">
      {eventos.map((e) => (
        <li key={e.tipo + e.fecha + e.titulo}>
          <p className="flex flex-wrap items-center gap-2 text-xs">
            <span className={cn("rounded-md px-2 py-0.5 font-semibold", TONO[e.tipo])}>{EVENTO_LABEL[e.tipo]}</span>
            <span className="font-semibold text-slate-600">
              {e.tipo === "entrega" && "Hasta el "}{fechaLarga(e.fecha)}
              {e.fecha === hoy && <span className="text-brand"> (hoy)</span>}
            </span>
          </p>
          <p className="mt-1 text-[15px] font-semibold leading-snug">{e.titulo}</p>
          {e.detalle && <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{e.detalle}</p>}
        </li>
      ))}
    </ul>
  );
}
