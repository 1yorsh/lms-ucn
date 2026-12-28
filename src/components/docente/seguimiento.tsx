"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Circle, Download, Search, Target, TrendingUp, Users, Award } from "lucide-react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { cn, formatFecha, formatFechaHora, TIPO_LABEL } from "@/lib/utils";
import type { AnaliticaModulo, EstudianteAnalitica } from "@/server/types";

export function Seguimiento({ data }: { data: AnaliticaModulo }) {
  const { kpis, estudiantes, items, modulo } = data;
  const [filtro, setFiltro] = useState("");
  const [selId, setSelId] = useState<string | null>(estudiantes[0]?.usuarioId ?? null);

  const visibles = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    return q ? estudiantes.filter((e) => e.correo.toLowerCase().includes(q) || e.nombre.toLowerCase().includes(q)) : estudiantes;
  }, [filtro, estudiantes]);
  const sel = estudiantes.find((e) => e.usuarioId === selId) ?? null;

  const exportarCsv = () => {
    const filas = [
      ["correo", "nombre", "completados", "total", "avance_pct", "quiz_promedio", "ultima_actividad"],
      ...estudiantes.map((e) => [e.correo, e.nombre, e.completados, items.length, e.avance, e.quizPromedio ?? "", e.ultimaActividad ?? ""]),
    ];
    const csv = filas.map((f) => f.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `seguimiento_${modulo.codigo}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Users} label="Estudiantes activos" value={String(kpis.activos)} tone="ink" hint={`Con avance registrado en ${modulo.title}`} />
        <Kpi icon={TrendingUp} label="Avance promedio" value={`${kpis.avancePromedio}%`} tone="brand" hint={`Sobre ${items.length} píldoras del módulo`} />
        <Kpi icon={Award} label="Promedio en quizzes" value={kpis.quizPromedio === null ? "—" : `${kpis.quizPromedio}%`} tone="success" hint="Rendimiento en actividades prácticas" />
        <Kpi icon={AlertTriangle} label="Alerta de rezago (<30%)" value={String(kpis.rezagados)} tone="danger" hint="Estudiantes bajo el umbral mínimo" />
      </div>

      {data.errores.length > 0 && (
        <section className="rounded-[14px] border border-line bg-white p-5">
          <h2 className="font-bold">Preguntas con más errores</h2>
          <p className="text-xs text-muted">Primer intento de cada estudiante en los quizzes y desafíos del módulo.</p>
          <ol className="mt-4 grid gap-5 lg:grid-cols-3">
            {data.errores.map((e) => (
              <li key={`${e.itemId}-${e.num}`} className="min-w-0">
                <p className="text-2xl font-bold text-danger tabular-nums">
                  {Math.round((e.fallos / e.total) * 100)}% <span className="text-xs font-normal text-muted">falló ({e.fallos} de {e.total})</span>
                </p>
                <p className="mt-1 text-sm font-semibold leading-snug">{e.preg}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600"><strong>Correcta:</strong> {e.correcta}</p>
                <p className="text-xs leading-relaxed text-slate-600"><strong>Error más común:</strong> {e.confusion}</p>
                <p className="mt-1 text-xs text-muted">{e.pildora}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Maestro-detalle */}
      <div className="grid gap-5 lg:grid-cols-[400px_1fr]">
        <section className="flex max-h-[calc(100dvh-180px)] min-h-[420px] flex-col rounded-[14px] border border-line bg-white">
          <div className="space-y-3 border-b border-line p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                placeholder="Filtrar estudiante por correo…"
                className="h-10 w-full rounded-lg border border-line pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted">
              <span>{visibles.length} de {estudiantes.length} estudiantes</span>
              {estudiantes.length > 0 && (
                <button onClick={exportarCsv} className="inline-flex items-center gap-1 font-semibold text-brand hover:underline">
                  <Download className="size-3.5" /> Exportar CSV
                </button>
              )}
            </div>
          </div>
          <ul className="scrollbar-thin flex-1 space-y-2.5 overflow-y-auto p-4">
            {visibles.map((e) => (
              <li key={e.usuarioId}>
                <TarjetaEstudiante e={e} total={items.length} activo={e.usuarioId === selId} onClick={() => setSelId(e.usuarioId)} />
              </li>
            ))}
            {visibles.length === 0 && (
              <li className="py-10 text-center text-sm text-muted">
                {estudiantes.length ? "Ningún correo coincide con la búsqueda." : "Aún no hay estudiantes con avance en este módulo."}
              </li>
            )}
          </ul>
        </section>

        <section className="flex max-h-[calc(100dvh-180px)] min-h-[420px] flex-col rounded-[14px] border border-line bg-white">
          {sel ? <Detalle e={sel} items={items} /> : <p className="m-auto text-sm text-muted">Selecciona un estudiante para ver su progreso.</p>}
        </section>
      </div>
    </div>
  );
}

const TONO = {
  ink: "text-ink",
  brand: "text-brand",
  success: "text-success",
  danger: "text-danger",
};

function Kpi({ icon: Icon, label, value, hint, tone }: { icon: typeof Users; label: string; value: string; hint: string; tone: keyof typeof TONO }) {
  return (
    <div className="rounded-[14px] border border-line bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
        <Icon className={cn("size-4", TONO[tone])} />
      </div>
      <p className={cn("mt-2 text-3xl font-bold", TONO[tone])}>{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}

function TarjetaEstudiante({ e, total, activo, onClick }: { e: EstudianteAnalitica; total: number; activo: boolean; onClick: () => void }) {
  const tone = e.avance < 30 ? "danger" : e.avance < 70 ? "warning" : "success";
  return (
    <button
      onClick={onClick}
      className={cn("w-full rounded-xl border p-3.5 text-left transition-colors", activo ? "border-brand bg-brand-softer" : "border-line hover:bg-slate-50")}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{e.correo}</p>
          <p className="truncate text-xs text-muted">{e.nombre}</p>
        </div>
        <span className="shrink-0 text-sm font-semibold text-brand">{e.avance}% ({e.completados}/{total})</span>
      </div>
      <ProgressBar value={e.avance} tone={tone} className="my-2.5" />
      <div className="flex justify-between text-xs text-muted">
        <span>Quizzes: <strong className="text-ink">{e.quizPromedio === null ? "Sin intentos" : `${e.quizPromedio}%`}</strong></span>
        <span>Último: {e.ultimaActividad ? formatFecha(e.ultimaActividad) : "—"}</span>
      </div>
    </button>
  );
}

function Detalle({ e, items }: { e: EstudianteAnalitica; items: AnaliticaModulo["items"] }) {
  const porItem = new Map(e.progresos.map((p) => [p.itemId, p]));
  let leccionPrevia = "";
  return (
    <>
      <div className="m-4 mb-0 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand/20 bg-brand-softer px-4 py-3">
        <p className="text-sm font-semibold">
          Detalle de progreso: <span className="text-brand">{e.correo}</span>
        </p>
        <span className="flex items-center gap-1 text-xs font-medium text-muted"><Target className="size-3.5" /> Desglose por actividad</span>
      </div>
      <ol className="scrollbar-thin flex-1 space-y-2 overflow-y-auto p-4">
        {items.map((it) => {
          const p = porItem.get(it.id);
          const hecho = !!p?.completado;
          const cabecera = it.leccionTitle !== leccionPrevia ? it.leccionTitle : null;
          leccionPrevia = it.leccionTitle;
          return (
            <li key={it.id}>
              {cabecera && <p className="mt-3 mb-1.5 px-1 text-[11px] font-bold tracking-wide text-muted uppercase first:mt-0">{cabecera}</p>}
              <div className={cn("flex items-center justify-between gap-3 rounded-xl border px-4 py-3", hecho ? "border-success/25 bg-success-soft/40" : "border-line bg-slate-50/50")}>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{it.title}</p>
                  <p className="text-xs text-muted">{TIPO_LABEL[it.tipoContenido]} • {it.duracionMin} min</p>
                </div>
                {hecho ? (
                  <div className="shrink-0 text-right text-xs">
                    <p className="flex items-center justify-end gap-1 font-semibold text-success"><CheckCircle2 className="size-4" /> Completado</p>
                    <p className="text-muted">
                      {p!.puntajeActividad !== null && <strong className="text-ink">Nota {Math.round(p!.puntajeActividad)}% · </strong>}
                      {formatFechaHora(p!.fechaCompletado)}
                    </p>
                  </div>
                ) : (
                  <span className="flex shrink-0 items-center gap-1 text-xs text-muted"><Circle className="size-3.5" /> Pendiente</span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
