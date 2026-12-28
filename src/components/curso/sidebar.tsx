"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays, Check, ChevronDown, ChevronRight, FileUp, Flag, Lock, PlayCircle, Sparkles, Target, Trophy, X } from "lucide-react";
import type { EstadoModulo } from "@/lib/progress-engine";
import { useHoy } from "@/lib/hooks";
import { cn, esMismoDia, etiquetaModulo, TIPO_LABEL } from "@/lib/utils";
import { ProgressBar } from "@/components/ui/progress-bar";
import { OfrecidoPor } from "@/components/ui/marca-ucn";
import type { ModuloCurso, ModuloResumen } from "@/server/types";

const META_DIARIA = 3;

interface Props {
  modulo: ModuloCurso;
  modulos: ModuloResumen[];
  estado: EstadoModulo;
  activoId: number | null;
  recientes: string[];
  intro: { href: string; conVideo: boolean } | null;
  hrefSemana: string | null;
  onSelect: (id: number) => void;
  onClose: () => void;
}

export function Sidebar({ modulo, modulos, estado, activoId, recientes, intro, hrefSemana, onSelect, onClose }: Props) {
  const leccionActiva = estado.itemsOrdenados.find((i) => i.id === activoId)?.leccionId;
  const [abiertas, setAbiertas] = useState<Set<number>>(() => new Set(leccionActiva ? [leccionActiva] : []));
  const [leccionPrevia, setLeccionPrevia] = useState(leccionActiva);
  // Al navegar a otra lección (p. ej. "Siguiente elemento"), se despliega automáticamente.
  if (leccionActiva !== leccionPrevia) {
    setLeccionPrevia(leccionActiva);
    if (leccionActiva && !abiertas.has(leccionActiva)) setAbiertas(new Set([...abiertas, leccionActiva]));
  }

  const toggle = (id: number) =>
    setAbiertas((prev) => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      return s;
    });

  return (
    <div className="scrollbar-thin flex h-full w-[340px] flex-col gap-4 overflow-y-auto p-4 lg:w-[360px]">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Contenido del módulo</h2>
        <button onClick={onClose} className="rounded-md p-1.5 text-muted hover:bg-slate-100 hover:text-ink" aria-label="Cerrar temario">
          <X className="size-5" />
        </button>
      </div>

      {intro && (
        <Link
          href={intro.href}
          className="group flex items-center gap-3 rounded-xl bg-gradient-to-r from-brand to-[#002f75] p-3 text-white shadow-sm transition hover:shadow-md"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25">
            {intro.conVideo ? <PlayCircle className="size-5" aria-hidden /> : <Sparkles className="size-5" aria-hidden />}
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block text-sm font-bold">Introducción del curso</span>
            <span className="block text-xs text-white/75">{intro.conVideo ? "Video de bienvenida y ruta" : "Bienvenida y ruta del curso"}</span>
          </span>
          <ChevronRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}

      {hrefSemana && (
        <Link href={hrefSemana} className="group flex items-center gap-3 rounded-xl border border-line bg-white p-3 transition hover:border-brand/40">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <CalendarDays className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block text-sm font-bold">Tu semana</span>
            <span className="block text-xs text-muted">Qué hacer ahora y calendario</span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}

      {/* Selector de módulos publicados */}
      <nav className="flex flex-wrap gap-2" aria-label="Módulos">
        {modulos.map((m) => {
          const activo = m.id === modulo.id;
          return (
            <Link
              key={m.id}
              href={`/curso?modulo=${m.id}`}
              title={m.title}
              aria-current={activo ? "page" : undefined}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide transition-colors",
                activo ? "bg-brand text-white shadow-sm" : "border border-line bg-white text-slate-600 hover:border-brand/40 hover:text-brand",
              )}
            >
              {etiquetaModulo(m.codigo, m.orden)}
            </Link>
          );
        })}
        {modulo.estado === "Borrador" && (
          <span className="rounded-full bg-warning-soft px-3.5 py-1.5 text-xs font-bold text-amber-800">{etiquetaModulo(modulo.codigo)} · Borrador</span>
        )}
      </nav>

      <MetaDiaria recientes={recientes} />

      {/* Trabajos aplicados: abiertos desde el inicio del módulo */}
      {estado.itemsOrdenados.filter((i) => i.pideEntrega).map((i) => (
        <button
          key={i.id}
          onClick={() => onSelect(i.id)}
          className="flex w-full items-center gap-3 rounded-xl border border-line bg-white p-3 text-left transition hover:border-brand/40"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
            {estado.completados.has(i.id) ? <Check className="size-5" aria-hidden /> : <FileUp className="size-5" aria-hidden />}
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block text-sm font-bold">{i.title.replace(/^\d+\.\d+\s+/, "")}</span>
            <span className="mt-0.5 block text-xs text-muted">{estado.completados.has(i.id) ? "Listo" : "Ya puedes avanzar en él"}</span>
          </span>
        </button>
      ))}

      {/* Temario en acordeón */}
      <div className="space-y-2.5">
        {estado.lecciones.map((l) => {
          const s = estado.statsLeccion.get(l.id)!;
          const abierta = abiertas.has(l.id);
          const esFinal = estado.desafio.activo && l.id === estado.leccionFinalId;
          const bloqueada = esFinal && !estado.desafio.abierto;
          const completa = s.total > 0 && s.completados === s.total;
          return (
            <section key={l.id} className="space-y-1.5">
              <button
                onClick={() => toggle(l.id)}
                aria-expanded={abierta}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors",
                  abierta ? "border-brand/30 bg-brand-softer" : "border-line bg-white hover:bg-slate-50",
                )}
              >
                <div className="min-w-0 flex-1">
                  {esFinal ? (
                    <p className={cn("mb-0.5 flex items-center gap-1 text-[11px] font-bold tracking-wide", bloqueada ? "text-warning" : "text-success")}>
                      {bloqueada ? <Lock className="size-3" /> : <Flag className="size-3" />}
                      DESAFÍO FINAL • Requiere {estado.desafio.requeridas} lecciones ({Math.min(estado.desafio.aprobadas, estado.desafio.requeridas)}/{estado.desafio.requeridas})
                    </p>
                  ) : null}
                  <p className="text-[11px] font-semibold text-brand">
                    {l.subgrupo} • {s.completados}/{s.total}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-snug font-bold text-ink">{l.title}</p>
                </div>
                <span className="mt-1 flex items-center gap-1.5">
                  {completa && <Check className="size-4 text-success" aria-label="Lección completada" />}
                  <ChevronDown className={cn("size-4 text-brand transition-transform", abierta && "rotate-180")} />
                </span>
              </button>

              {abierta && (
                <ul className="animate-fade-in space-y-1.5 pl-3">
                  {l.items.map((i) => {
                    const hecho = estado.completados.has(i.id);
                    const lock = estado.bloqueos.get(i.id);
                    const activo = i.id === activoId;
                    return (
                      <li key={i.id}>
                        <button
                          onClick={() => onSelect(i.id)}
                          aria-current={activo ? "true" : undefined}
                          aria-disabled={!!lock}
                          className={cn(
                            "group flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                            activo ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-slate-300",
                            lock && "bg-slate-50/80",
                          )}
                        >
                          <span className="mt-0.5 shrink-0">
                            {hecho ? (
                              <span className="flex size-6 items-center justify-center rounded-full bg-success text-white"><Check className="size-3.5" strokeWidth={3} /></span>
                            ) : lock ? (
                              <span className="flex size-6 items-center justify-center rounded-full bg-slate-100 text-slate-400"><Lock className="size-3.5" /></span>
                            ) : (
                              <span className={cn("block size-6 rounded-full border-2", activo ? "border-brand" : "border-slate-300")} />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className={cn("block text-[13px] leading-snug", activo ? "font-bold text-ink" : "font-medium", lock ? "text-slate-400" : "text-ink")}>
                              {i.title}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-muted">
                              {TIPO_LABEL[i.tipoContenido]} • {i.duracionMin} min
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <OfrecidoPor className="mt-auto" />
    </div>
  );
}

function MetaDiaria({ recientes }: { recientes: string[] }) {
  const hoy = useHoy();
  const hechas = hoy ? recientes.filter((f) => esMismoDia(new Date(f), hoy)).length : 0;
  const logrado = hechas >= META_DIARIA;
  return (
    <div className={cn("rounded-xl border p-4 transition-colors", logrado ? "border-success/30 bg-success-soft/60" : "border-line bg-white")}>
      <div className="flex items-center gap-2">
        {logrado ? <Trophy className="size-4 text-success" /> : <Target className="size-4 text-brand" />}
        <p className="text-sm font-bold">
          El objetivo de hoy • {Math.min(hechas, META_DIARIA)}/{META_DIARIA} píldoras
        </p>
      </div>
      <ProgressBar value={(Math.min(hechas, META_DIARIA) / META_DIARIA) * 100} tone={logrado ? "success" : "brand"} className="my-2.5" label="Meta diaria" />
      <p className="text-xs text-muted">
        {logrado
          ? "¡Meta cumplida! Excelente ritmo, sigue así. 🎉"
          : hechas > 0
            ? `¡Buen avance! Te faltan ${META_DIARIA - hechas} para cumplir la meta de hoy.`
            : `Completa hoy mismo ${META_DIARIA} elementos para mantener un buen ritmo.`}
      </p>
    </div>
  );
}
