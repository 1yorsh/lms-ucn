"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BriefcaseBusiness, Clock, Cpu, Database, Lock, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SelloUCN, UCN } from "@/components/ui/marca-ucn";
import { etiquetaNivel, type CursoCatalogo } from "@/lib/catalogo";
import { cn, pct } from "@/lib/utils";

const TEMAS = {
  gch: { fondo: "from-brand to-[#002f75]", icono: Users },
  digital: { fondo: "from-[#0e7490] to-[#164e63]", icono: Cpu },
  coaching: { fondo: "from-[#7c3aed] to-[#3b0764]", icono: BriefcaseBusiness },
  sap: { fondo: "from-[#0f766e] to-[#022c22]", icono: Database },
} as const;

export interface AvanceCurso {
  modulos: number;
  totalItems: number;
  completados: number;
}

export function CatalogoCursos({ cursos, avance }: { cursos: CursoCatalogo[]; avance: Record<string, AvanceCurso> }) {
  const semestres = [...new Set(cursos.map((c) => c.semestre))].sort((a, b) => a - b);
  const [filtro, setFiltro] = useState<number | "todos">("todos");
  const visibles = filtro === "todos" ? cursos : cursos.filter((c) => c.semestre === filtro);

  return (
    <section aria-labelledby="titulo-catalogo">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="titulo-catalogo" className="text-2xl font-bold">Cursos disponibles</h2>
          <p className="mt-1 text-sm text-muted">Elige según tu nivel en la malla de Ingeniería Civil Industrial.</p>
        </div>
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

      <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {visibles.map((c) => (
          <li key={c.slug}>
            <TarjetaCurso curso={c} avance={avance[c.slug]} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function TarjetaCurso({ curso, avance }: { curso: CursoCatalogo; avance?: AvanceCurso }) {
  const disponible = curso.estado === "disponible" && !!curso.href;
  const tema = TEMAS[curso.tema];
  const Icono = tema.icono;
  const progreso = avance ? pct(avance.completados, avance.totalItems) : 0;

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
        {!disponible && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold text-white">
            <Lock className="size-3" aria-hidden /> Próximamente
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2">
          <SelloUCN className="size-6" />
          <span className="truncate text-xs text-muted">{UCN.nombre}</span>
        </div>
        <h3 className="mt-2 text-base font-bold leading-snug">{curso.titulo}</h3>
        <p className="mt-1 line-clamp-3 text-sm text-muted">{curso.descripcion}</p>

        <p className="mt-3 text-xs text-slate-600">
          <span className="font-semibold">Habilidades:</span> {curso.habilidades.join(", ")}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap gap-1.5">
            <Badge tone={curso.tipo === "Obligatorio" ? "brand" : "neutral"}>{curso.tipo}</Badge>
            <Badge tone="neutral">{etiquetaNivel(curso.semestre)}</Badge>
          </div>

          {disponible && avance ? (
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-xs text-muted">
                <span>{avance.modulos} módulos</span>
                <span className="font-semibold text-ink">{progreso}% completado</span>
              </div>
              <ProgressBar value={progreso} tone={progreso === 100 ? "success" : "brand"} label={`Avance en ${curso.titulo}`} />
              <span className="mt-2 flex h-10 items-center justify-center gap-2 rounded-lg bg-brand text-sm font-semibold text-white group-hover:bg-brand-hover">
                {avance.completados > 0 ? "Continuar curso" : "Comenzar curso"} <ArrowRight className="size-4" aria-hidden />
              </span>
            </div>
          ) : (
            <span className="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-slate-50 text-sm font-semibold text-muted">
              <Clock className="size-4" aria-hidden /> Aún no disponible
            </span>
          )}
        </div>
      </div>
    </article>
  );

  return disponible ? (
    <Link href={curso.href!} className="group block h-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
      {contenido}
    </Link>
  ) : (
    <div aria-disabled className="h-full cursor-not-allowed" title="Este curso aún no está disponible">
      {contenido}
    </div>
  );
}
