"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BookOpen, BriefcaseBusiness, Clock, Cpu, Database, LayoutDashboard, Lock, PencilRuler, Play, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SelloUCN, UCN } from "@/components/ui/marca-ucn";
import { esTema, etiquetaNivel, hrefCurso, hrefPanelDocente, type CursoCatalogo, type RelacionCurso } from "@/lib/catalogo";
import { cn, pct } from "@/lib/utils";

export const TEMAS = {
  gch: { fondo: "from-brand to-[#002f75]", icono: Users },
  digital: { fondo: "from-[#0e7490] to-[#164e63]", icono: Cpu },
  coaching: { fondo: "from-[#7c3aed] to-[#3b0764]", icono: BriefcaseBusiness },
  sap: { fondo: "from-[#0f766e] to-[#022c22]", icono: Database },
  general: { fondo: "from-[#ea580c] to-[#7c2d12]", icono: BookOpen },
} as const;

export interface AvanceCurso {
  modulos: number;
  totalItems: number;
  completados: number;
}

const SECCIONES: { relacion: RelacionCurso; titulo: string; ayuda: string }[] = [
  { relacion: "admin", titulo: "Todos los cursos", ayuda: "Como administrador puedes entrar a cualquier curso y gestionarlo." },
  { relacion: "docente", titulo: "Cursos que impartes", ayuda: "Entra al curso o abre su panel docente para editar contenido y ver a tus estudiantes." },
  { relacion: "estudiante", titulo: "Mis cursos", ayuda: "Los cursos en los que estás inscrito." },
  { relacion: "oferta", titulo: "Otros cursos de la malla", ayuda: "Para acceder, tu docente o la administración debe inscribirte." },
];

export function CatalogoCursos({ cursos, avance }: { cursos: CursoCatalogo[]; avance: Record<number, AvanceCurso> }) {
  const semestres = [...new Set(cursos.map((c) => c.semestre))].sort((a, b) => a - b);
  const [filtro, setFiltro] = useState<number | "todos">("todos");
  const visibles = filtro === "todos" ? cursos : cursos.filter((c) => c.semestre === filtro);
  const secciones = SECCIONES.map((s) => ({ ...s, cursos: visibles.filter((c) => c.relacion === s.relacion) })).filter((s) => s.cursos.length);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="text-sm text-muted">Filtra según tu nivel en la malla de Ingeniería Civil Industrial.</p>
        <div className="scrollbar-thin flex gap-2 overflow-x-auto" role="tablist" aria-label="Filtrar por nivel">
          {(["todos", ...semestres] as const).map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={filtro === s}
              onClick={() => setFiltro(s)}
              className={cn(
                "h-9 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors",
                filtro === s ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand/40",
              )}
            >
              {s === "todos" ? "Todos" : `${s}.º semestre`}
            </button>
          ))}
        </div>
      </div>

      {secciones.length === 0 && (
        <p className="rounded-card border border-line bg-white p-10 text-center text-muted">
          Aún no tienes cursos asignados. Cuando tu docente o la administración te inscriba, aparecerán aquí.
        </p>
      )}

      {secciones.map((s) => (
        <section key={s.relacion} aria-labelledby={`sec-${s.relacion}`}>
          <h2 id={`sec-${s.relacion}`} className="text-2xl font-bold">{s.titulo}</h2>
          <p className="mt-1 text-sm text-muted">{s.ayuda}</p>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {s.cursos.map((c) => (
              <li key={c.id} className="flex flex-col gap-2">
                <TarjetaCurso curso={c} avance={avance[c.id]} />
                {(c.relacion === "admin" || c.relacion === "docente") && (
                  <Link
                    href={hrefPanelDocente(c.slug)}
                    className="flex h-9 items-center justify-center gap-2 rounded-lg border border-line bg-white text-sm font-semibold text-ink hover:bg-slate-50"
                  >
                    <LayoutDashboard className="size-4" aria-hidden /> Panel docente
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function TarjetaCurso({ curso, avance }: { curso: CursoCatalogo; avance?: AvanceCurso }) {
  const disponible = curso.puedeEntrar;
  const gestor = curso.relacion === "admin" || curso.relacion === "docente";
  const tema = TEMAS[esTema(curso.tema) ? curso.tema : "general"];
  const Icono = tema.icono;
  const progreso = avance ? pct(avance.completados, avance.totalItems) : 0;

  const bloqueo =
    curso.relacion === "oferta"
      ? curso.estado === "Abierto" ? "No inscrito" : "Próximamente"
      : curso.estado === "Abierto" ? null : "Próximamente";

  const contenido = (
    <article
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition",
        disponible ? "hover:-translate-y-0.5 hover:shadow-lg" : "opacity-90",
      )}
    >
      <div className={cn("relative flex h-36 items-center justify-center bg-gradient-to-br", tema.fondo, !disponible && "grayscale-[60%]")}>
        <SelloUCN className="pointer-events-none absolute -right-8 -bottom-8 size-36 opacity-10 grayscale" />
        <Icono className="size-14 text-white/90" strokeWidth={1.5} aria-hidden />
        {curso.introConVideo && disponible && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 py-1 pr-2.5 pl-1 text-[11px] font-semibold text-ink shadow-sm transition group-hover:scale-105">
            <span className="flex size-5 items-center justify-center rounded-full bg-brand text-white">
              <Play className="ml-px size-2.5 fill-current" aria-hidden />
            </span>
            Video de introducción
          </span>
        )}
        {curso.estado === "Borrador" ? (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-semibold text-amber-950">
            <PencilRuler className="size-3" aria-hidden /> Borrador
          </span>
        ) : (
          bloqueo && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold text-white">
              <Lock className="size-3" aria-hidden /> {bloqueo}
            </span>
          )
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2">
          <SelloUCN className="size-6" />
          <span className="truncate text-xs text-muted">{UCN.nombre}</span>
        </div>
        <h3 className="mt-2 text-base font-bold leading-snug">{curso.titulo}</h3>
        <p className="mt-1 line-clamp-3 text-sm text-muted">{curso.descripcion}</p>

        {curso.docentes.length > 0 && (
          <p className="mt-3 text-xs text-slate-600">
            <span className="font-semibold">Docente{curso.docentes.length > 1 ? "s" : ""}:</span> {curso.docentes.join(", ")}
          </p>
        )}
        {curso.habilidades.length > 0 && (
          <p className="mt-1 text-xs text-slate-600">
            <span className="font-semibold">Habilidades:</span> {curso.habilidades.join(", ")}
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap gap-1.5">
            <Badge tone={curso.tipo === "Obligatorio" ? "brand" : "neutral"}>{curso.tipo}</Badge>
            <Badge tone="neutral">{etiquetaNivel(curso.semestre)}</Badge>
          </div>

          {disponible ? (
            <div className="mt-4 space-y-2">
              {avance && !gestor && (
                <>
                  <div className="flex justify-between text-xs text-muted">
                    <span>{avance.modulos} módulos</span>
                    <span className="font-semibold text-ink">{progreso}% completado</span>
                  </div>
                  <ProgressBar value={progreso} tone={progreso === 100 ? "success" : "brand"} label={`Avance en ${curso.titulo}`} />
                </>
              )}
              {avance && gestor && <p className="text-xs text-muted">{avance.modulos} módulos publicados</p>}
              <span className="mt-2 flex h-10 items-center justify-center gap-2 rounded-lg bg-brand text-sm font-semibold text-white group-hover:bg-brand-hover">
                {gestor ? "Ver curso" : avance && avance.completados > 0 ? "Continuar curso" : "Comenzar curso"} <ArrowRight className="size-4" aria-hidden />
              </span>
            </div>
          ) : (
            <span className="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-slate-50 text-sm font-semibold text-muted">
              <Clock className="size-4" aria-hidden /> {curso.relacion === "oferta" && curso.estado === "Abierto" ? "Requiere inscripción" : "Aún no disponible"}
            </span>
          )}
        </div>
      </div>
    </article>
  );

  return disponible ? (
    <Link href={hrefCurso(curso.slug)} className="group block flex-1 rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
      {contenido}
    </Link>
  ) : (
    <div aria-disabled className="flex-1 cursor-not-allowed" title={bloqueo ?? "Este curso aún no está disponible"}>
      {contenido}
    </div>
  );
}
