"use client";

import Link from "next/link";
import { useCallback, useEffect } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  GraduationCap,
  Layers,
  LayoutDashboard,
  MonitorPlay,
  PencilLine,
  PenLine,
  PlayCircle,
  Sparkles,
  Target,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Logo } from "@/components/ui/logo";
import { OfrecidoPor, SelloUCN } from "@/components/ui/marca-ucn";
import { MenuUsuario, type UsuarioHeader } from "@/components/curso/course-header";
import { TEMAS } from "@/components/portafolio/catalogo-cursos";
import { registrarIntro } from "@/server/actions/intro";
import { esTema, etiquetaNivel } from "@/lib/catalogo";
import { formatDuracion, type IntroCursoVista } from "@/lib/intro";
import { cn, etiquetaModulo, pct } from "@/lib/utils";
import { VideoIntro } from "./video-intro";

interface Props {
  data: IntroCursoVista;
  usuario: UsuarioHeader;
  /** Docente o admin: ve accesos de edición y no deja registro de visita. */
  gestor: boolean;
  /** Enlace a «Tu semana» (null si el curso no tiene calendario visible). */
  hrefSemana: string | null;
  /** Día de la clase según el calendario ("martes"), si está a la vista. */
  diaClase: string | null;
}

export function PortadaCurso({ data, usuario, gestor, hrefSemana, diaClase }: Props) {
  const { curso, intro, ruta, totales, docentes, vista } = data;
  const tema = TEMAS[esTema(curso.tema) ? curso.tema : "general"];
  const avance = pct(totales.completados, totales.items);
  const empezado = totales.completados > 0;
  const titulo = intro.titulo || `Bienvenida a ${curso.titulo}`;
  const hrefContinuar = data.continuarModuloId ? `/curso?modulo=${data.continuarModuloId}` : null;
  const moduloContinuar = ruta.find((m) => m.id === data.continuarModuloId);
  const textoCta = !empezado ? "Comenzar el curso" : avance === 100 ? "Repasar el curso" : "Continuar el curso";
  const hrefEditar = `${usuario.panelDocente}&tab=introduccion`;

  // La visita queda registrada al abrir la portada (sólo estudiantes).
  useEffect(() => {
    if (!gestor) void registrarIntro({ cursoId: curso.id });
  }, [gestor, curso.id]);

  const onAvance = useCallback((p: number) => {
    if (!gestor) void registrarIntro({ cursoId: curso.id, avance: p });
  }, [gestor, curso.id]);

  const lecturas = ruta.reduce((s, m) => s + m.items - m.videos - m.actividades, 0);
  const videos = ruta.reduce((s, m) => s + m.videos, 0);
  const actividades = ruta.reduce((s, m) => s + m.actividades, 0);
  const trabajos = ruta.reduce((s, m) => s + m.trabajos, 0);
  const desafios = ruta.filter((m) => m.tieneDesafio).length;

  return (
    <div className="flex min-h-dvh flex-col pb-20 lg:pb-0">
      {/* ===== Barra superior ===== */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/90 text-white backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
          <Link href="/cursos" className="flex shrink-0 items-center gap-3 rounded-lg bg-white px-2 py-1" title="Volver a mis cursos">
            <Logo />
          </Link>
          <nav aria-label="Ruta" className="hidden min-w-0 items-center gap-2 text-sm text-white/70 sm:flex">
            <Link href="/cursos" className="hover:text-white">Mis cursos</Link>
            <span aria-hidden>/</span>
            <span className="truncate font-semibold text-white">{curso.titulo}</span>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {usuario.panelDocente && (
              <Link href={hrefEditar} className="hidden h-10 items-center gap-2 rounded-lg bg-white/10 px-4 text-sm font-semibold hover:bg-white/20 sm:inline-flex">
                <PencilLine className="size-4" aria-hidden /> Editar introducción
              </Link>
            )}
            <div className="rounded-full bg-white text-ink">
              <MenuUsuario usuario={usuario} />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ===== Hero ===== */}
        <section className="relative overflow-hidden bg-slate-950 text-white">
          <div className={cn("absolute inset-0 bg-gradient-to-br opacity-80", tema.fondo)} aria-hidden />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(255,255,255,0.18),transparent_40%),radial-gradient(circle_at_10%_90%,rgba(2,6,23,0.7),transparent_55%)]" aria-hidden />
          <div
            className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.9)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
            aria-hidden
          />
          <SelloUCN className="pointer-events-none absolute -bottom-24 -left-24 size-80 opacity-[0.06] grayscale" />

          <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)] lg:py-16">
            <div className="min-w-0 animate-slide-up">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/20 backdrop-blur">
                <Sparkles className="size-3.5" aria-hidden /> Introducción al curso
                {vista.primeraVez && !gestor && <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-950">NUEVO PARA TI</span>}
                {gestor && <span className="rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-bold">VISTA DOCENTE</span>}
              </p>
              <h1 className="mt-4 text-3xl leading-[1.1] font-extrabold tracking-tight text-balance sm:text-4xl xl:text-5xl">{titulo}</h1>
              {curso.descripcion && <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{curso.descripcion}</p>}

              <ul className="mt-6 flex flex-wrap gap-2 text-sm">
                <Dato icono={Layers}>{totales.modulos} módulos</Dato>
                <Dato icono={BookOpen}>{totales.lecciones} lecciones</Dato>
                {totales.minutos > 0 && <Dato icono={Clock}>{formatDuracion(totales.minutos)} de contenido</Dato>}
                <Dato icono={GraduationCap}>{etiquetaNivel(curso.semestre)}</Dato>
              </ul>

              {docentes.length > 0 && (
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {docentes.slice(0, 3).map((d) => (
                      <Avatar key={d.correo} nombre={d.nombre} src={d.avatarUrl} className="size-10 ring-2 ring-white/80" />
                    ))}
                  </div>
                  <p className="text-sm leading-tight text-white/80">
                    <span className="block text-[11px] tracking-wider text-white/60 uppercase">Equipo docente</span>
                    <span className="font-semibold text-white">{docentes.map((d) => d.nombre).join(" · ")}</span>
                  </p>
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {hrefContinuar && (
                  <Link
                    href={hrefContinuar}
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-base font-bold text-brand shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-blue-50"
                  >
                    {textoCta} <ArrowRight className="size-5" aria-hidden />
                  </Link>
                )}
                {hrefSemana && (
                  <Link href={hrefSemana} className="inline-flex h-12 items-center gap-2 rounded-xl bg-white/15 px-6 text-base font-bold ring-1 ring-white/30 transition hover:bg-white/25">
                    <CalendarDays className="size-5" aria-hidden /> Tu semana
                  </Link>
                )}
                <a href="#ruta" className="inline-flex h-12 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white/90 ring-1 ring-white/30 hover:bg-white/10">
                  Ver la ruta del curso
                </a>
              </div>

              {!gestor && totales.items > 0 && (
                <div className="mt-6 max-w-sm">
                  <div className="mb-1.5 flex justify-between text-xs text-white/75">
                    <span>{empezado && moduloContinuar ? `Vas en ${etiquetaModulo(moduloContinuar.codigo, moduloContinuar.orden)}` : "Aún no comienzas"}</span>
                    <span className="font-semibold text-white">{avance}% completado</span>
                  </div>
                  <ProgressBar value={avance} tone={avance === 100 ? "success" : "brand"} className="bg-white/20" label="Avance del curso" />
                </div>
              )}
            </div>

            <div className="min-w-0 animate-fade-in">
              <VideoIntro
                url={intro.videoUrl}
                portada={intro.portadaUrl}
                titulo={titulo}
                duracionSeg={intro.duracionSeg}
                onAvance={onAvance}
                siguiente={hrefContinuar && moduloContinuar ? { texto: `${textoCta}: ${etiquetaModulo(moduloContinuar.codigo, moduloContinuar.orden)}`, href: hrefContinuar } : null}
                sinVideo={
                  gestor ? (
                    <>
                      <p className="font-semibold text-white">Aquí irá el video de bienvenida</p>
                      <p className="mt-1 text-white/70">Pega un enlace de YouTube, Vimeo o un archivo .mp4 desde el editor.</p>
                      {usuario.panelDocente && (
                        <Link href={hrefEditar} className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-brand">
                          <PencilLine className="size-4" aria-hidden /> Agregar video
                        </Link>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-white">El video de bienvenida llegará pronto</p>
                      <p className="mt-1 text-white/70">Mientras tanto, revisa lo que aprenderás y la ruta del curso.</p>
                    </>
                  )
                }
              />
              {vista.videoCompleto && !gestor && (
                <p className="mt-3 flex items-center gap-1.5 text-sm text-emerald-200">
                  <CheckCircle2 className="size-4" aria-hidden /> Ya viste la introducción completa
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ===== Cuerpo ===== */}
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-8">
            {desafios > 0 && trabajos > 0 && <ComoEstudiar totales={totales} diaClase={diaClase} />}

            {intro.aprendizajes.length > 0 && (
              <section aria-labelledby="aprenderas" className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                <h2 id="aprenderas" className="flex items-center gap-2 text-xl font-bold">
                  <Target className="size-5 text-brand" aria-hidden /> Lo que aprenderás
                </h2>
                <ul className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                  {intro.aprendizajes.map((a) => (
                    <li key={a} className="flex gap-3 text-[15px] leading-relaxed text-slate-700">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                        <Check className="size-3.5" strokeWidth={3} aria-hidden />
                      </span>
                      {a}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {intro.mensajeHtml && (
              <section aria-labelledby="bienvenida" className="relative overflow-hidden rounded-2xl border border-line bg-white p-6 sm:p-8">
                <span className="absolute top-4 right-6 font-serif text-8xl leading-none text-brand/10 select-none" aria-hidden>
                  &ldquo;
                </span>
                <h2 id="bienvenida" className="text-xl font-bold">Mensaje de bienvenida</h2>
                <div className="prose-lms mt-4 max-w-none" dangerouslySetInnerHTML={{ __html: intro.mensajeHtml }} />
                {docentes[0] && (
                  <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                    <Avatar nombre={docentes[0].nombre} src={docentes[0].avatarUrl} className="size-11" />
                    <div className="leading-tight">
                      <p className="font-semibold">{docentes[0].nombre}</p>
                      <p className="text-sm text-muted">{docentes.length > 1 ? "y el equipo docente" : "Docente del curso"}</p>
                    </div>
                  </div>
                )}
              </section>
            )}

            <section id="ruta" aria-labelledby="ruta-titulo" className="scroll-mt-24 rounded-2xl border border-line bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 id="ruta-titulo" className="text-xl font-bold">Ruta del curso</h2>
                <p className="text-sm text-muted">
                  {totales.modulos} módulos · {totales.items} píldoras{totales.minutos > 0 && ` · ${formatDuracion(totales.minutos)}`}
                </p>
              </div>
              {ruta.length === 0 ? (
                <p className="mt-5 rounded-xl bg-slate-50 p-6 text-center text-sm text-muted">Los módulos aparecerán aquí cuando el equipo docente los publique.</p>
              ) : (
                <ol className="relative mt-6 space-y-4">
                  <span className="absolute top-5 bottom-5 left-5 w-0.5 bg-gradient-to-b from-brand via-brand/40 to-line" aria-hidden />
                  {ruta.map((m, i) => {
                    const p = pct(m.completados, m.items);
                    const completo = m.items > 0 && m.completados >= m.items;
                    const actual = !gestor && m.id === data.continuarModuloId && empezado && !completo;
                    return (
                      <li key={m.id} className="relative flex gap-4">
                        <span
                          className={cn(
                            "relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-4 ring-white",
                            completo ? "bg-success text-white" : actual ? "bg-brand text-white" : "bg-brand-soft text-brand",
                          )}
                        >
                          {completo ? <Check className="size-5" strokeWidth={3} aria-label="Completado" /> : i + 1}
                        </span>
                        {/* La tarjeta es sólo de lectura: al módulo se entra con su botón. */}
                        <div
                          className={cn(
                            "min-w-0 flex-1 rounded-xl border p-4 sm:p-5",
                            actual ? "border-brand/40 bg-brand-softer" : "border-line bg-white",
                          )}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-ink px-2 py-0.5 text-[11px] font-bold tracking-wide text-white">{m.codigo}</span>
                            {actual && <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">Estás aquí</span>}
                            {m.tieneDesafio && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                <Flag className="size-3" aria-hidden /> Desafío final
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 text-base font-bold leading-snug sm:text-lg">{m.title}</h3>
                          {m.descripcion && <p className="mt-1 text-sm leading-relaxed text-muted">{m.descripcion}</p>}
                          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1"><BookOpen className="size-3.5" aria-hidden /> {m.lecciones} lecciones</span>
                            {m.videos > 0 && <span className="inline-flex items-center gap-1"><PlayCircle className="size-3.5" aria-hidden /> {m.videos} videos</span>}
                            {m.actividades > 0 && <span className="inline-flex items-center gap-1"><PenLine className="size-3.5" aria-hidden /> {m.actividades} actividades</span>}
                            {m.minutos > 0 && <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden /> {formatDuracion(m.minutos)}</span>}
                          </p>
                          {!gestor && m.items > 0 && (
                            <div className="mt-3 flex items-center gap-3">
                              <ProgressBar value={p} tone={completo ? "success" : "brand"} className="h-1.5" label={`Avance en ${m.codigo}`} />
                              <span className="w-10 shrink-0 text-right text-xs font-semibold text-slate-600 tabular-nums">{p}%</span>
                            </div>
                          )}
                          <Link
                            href={`/curso?modulo=${m.id}`}
                            aria-label={`Ir al módulo ${m.codigo}: ${m.title}`}
                            className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-brand/30 bg-white px-4 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
                          >
                            Ir al módulo <ArrowRight className="size-4" aria-hidden />
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          </div>

          {/* ===== Lateral ===== */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {gestor && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-amber-900">
                  <Eye className="size-4" aria-hidden /> Así la ven tus estudiantes
                </p>
                <p className="mt-1 text-sm text-amber-900/80">
                  {intro.obligatoria
                    ? "Es lo primero que verán cada vez que entren al curso."
                    : "Está disponible desde el temario, pero no se muestra sola al entrar."}
                </p>
                {usuario.panelDocente && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href={hrefEditar} className="inline-flex h-9 items-center gap-2 rounded-lg bg-ink px-3 text-sm font-semibold text-white hover:bg-slate-800">
                      <PencilLine className="size-4" aria-hidden /> Editar
                    </Link>
                    <Link href={usuario.panelDocente} className="inline-flex h-9 items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 text-sm font-semibold text-amber-900 hover:bg-amber-100">
                      <LayoutDashboard className="size-4" aria-hidden /> Panel docente
                    </Link>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-base font-bold">Este curso incluye</h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-700">
                {videos > 0 && <Incluye icono={MonitorPlay}>{videos} cápsulas de video</Incluye>}
                {lecturas > 0 && <Incluye icono={BookOpen}>{lecturas} lecturas y recursos</Incluye>}
                {actividades > 0 && <Incluye icono={PenLine}>{actividades} actividades y quizzes interactivos</Incluye>}
                {desafios > 0 && <Incluye icono={Flag}>{desafios} desafíos finales en cascada</Incluye>}
                <Incluye icono={CheckCircle2}>Tu avance se guarda automáticamente</Incluye>
                <Incluye icono={Clock}>Aprende a tu ritmo, semana a semana</Incluye>
              </ul>
            </div>

            {curso.habilidades.length > 0 && (
              <div className="rounded-2xl border border-line bg-white p-5">
                <h2 className="text-base font-bold">Habilidades que desarrollarás</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {curso.habilidades.map((h) => (
                    <li key={h} className="rounded-full border border-brand/20 bg-brand-softer px-3 py-1 text-xs font-semibold text-brand">{h}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-line bg-white p-5">
              <h2 className="text-base font-bold">Detalles</h2>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-xs text-muted">Tipo</dt><dd className="font-semibold">{curso.tipo}</dd></div>
                <div><dt className="text-xs text-muted">Nivel</dt><dd className="font-semibold">{curso.semestre}.º semestre</dd></div>
                {totales.estudiantes > 0 && <div><dt className="text-xs text-muted">Estudiantes</dt><dd className="font-semibold">{totales.estudiantes} inscritos</dd></div>}
                <div><dt className="text-xs text-muted">Modalidad</dt><dd className="font-semibold">En línea</dd></div>
              </dl>
            </div>

            <OfrecidoPor className="rounded-2xl" />
          </aside>
        </div>
      </main>

      {/* CTA fijo en celulares */}
      {hrefContinuar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 p-3 backdrop-blur lg:hidden">
          <Link href={hrefContinuar} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-brand text-base font-bold text-white">
            {textoCta} <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}

const PASOS = [
  ["Mira", "Píldoras breves con lo esencial"],
  ["Responde", "Quizzes que te muestran qué falta entender"],
  ["Resuelve", "Un desafío final con un caso en cada módulo"],
  ["Aplica", "Un trabajo en equipo por módulo"],
];

/** Cómo se estudia en el curso: los cuatro pasos de la plataforma y la clase. */
function ComoEstudiar({ totales, diaClase }: { totales: IntroCursoVista["totales"]; diaClase: string | null }) {
  const cifras = [
    [totales.modulos, "módulos"],
    [totales.lecciones, "lecciones"],
    [totales.items, "píldoras"],
    [`${Math.round(totales.minutos / 60)} h`, "de contenido"],
  ];
  return (
    <section aria-labelledby="como-estudiar" className="overflow-hidden rounded-2xl bg-slate-900 text-white">
      <div className="p-6 sm:p-8">
        <h2 id="como-estudiar" className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">Estudia a tu ritmo y llega a clase con dudas</h2>
        <ol className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {PASOS.map(([paso, detalle], i) => (
            <li key={paso} className="flex items-center gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-teal-300 text-lg font-bold text-slate-900">{i + 1}</span>
              <span>
                <span className="block text-lg font-bold leading-tight">{paso}</span>
                <span className="text-[15px] text-white/80">{detalle}</span>
              </span>
            </li>
          ))}
        </ol>
        {diaClase && (
          <p className="mt-6 rounded-xl bg-amber-300 px-5 py-4 text-slate-900">
            <strong className="block text-lg leading-tight first-letter:uppercase">{diaClase}: resuelves tus dudas en clase</strong>
            <span className="text-[15px]">Y practicas con un mini caso para llegar listo al bootcamp</span>
          </p>
        )}
      </div>
      <dl className="grid grid-cols-2 gap-4 bg-teal-700 px-6 py-5 text-center sm:grid-cols-4">
        {cifras.map(([n, que]) => (
          <div key={que} className="flex flex-col-reverse">
            <dt className="text-sm text-white/90">{que}</dt>
            <dd className="text-2xl font-extrabold tabular-nums">{n}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Dato({ icono: Icono, children }: { icono: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5 rounded-lg bg-black/20 px-3 py-1.5 font-medium text-white/90 ring-1 ring-white/15">
      <Icono className="size-4 text-white/70" /> {children}
    </li>
  );
}

function Incluye({ icono: Icono, children }: { icono: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
        <Icono className="size-4" />
      </span>
      {children}
    </li>
  );
}
