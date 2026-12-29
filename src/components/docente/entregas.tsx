"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { CalendarClock, CheckCircle2, Download, FileText, Inbox, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { NIVELES, formatoBytes, formatoNota, notaChilena } from "@/lib/archivos";
import { corregirEntrega } from "@/server/actions/entregas";
import type { EntregaVista, FilaEntregaDocente, HitoDocente } from "@/server/types";
import { cn, formatFechaHora } from "@/lib/utils";
import { Field, Input, Textarea } from "./form-fields";
import { conBase } from "@/lib/ruta-base";

const ESTADO = {
  sin: { label: "Sin entrega", cls: "bg-slate-100 text-slate-500" },
  Enviada: { label: "Por corregir", cls: "bg-brand-soft text-brand" },
  Corregida: { label: "Corregida", cls: "bg-success-soft text-green-800" },
  Reenvio: { label: "Pidió nueva versión", cls: "bg-warning-soft text-amber-900" },
} as const;

/** Pestaña Entregas: hitos del curso → estudiantes → corrección con rúbrica, nota y comentario. */
export function PanelEntregas({ base, hitos, hito, filas }: { base: string; hitos: HitoDocente[]; hito: HitoDocente | null; filas: FilaEntregaDocente[] }) {
  const [sel, setSel] = useState<string | null>(filas.find((f) => f.entrega)?.usuarioId ?? null);
  const fila = filas.find((f) => f.usuarioId === sel) ?? null;
  const entregadas = filas.filter((f) => f.entrega).length;

  if (!hito) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 p-6">
        <div className="rounded-xl border border-line bg-white p-10 text-center text-muted">
          <Inbox className="mx-auto mb-3 size-8" />
          <p>Ninguna píldora pide entrega todavía.</p>
          <p className="mt-1 text-sm">En el Constructor de Módulos, abre una lectura y activa <strong>Pide entrega de archivo</strong>.</p>
          <Link href={`${base}&tab=constructor`} className="mt-4 inline-block font-semibold text-brand hover:underline">Ir al Constructor</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-5 p-4 sm:p-6">
      <nav className="scrollbar-thin flex gap-2 overflow-x-auto pb-1" aria-label="Elegir hito">
        {hitos.map((h) => {
          const activo = h.itemId === hito.itemId;
          return (
            <Link
              key={h.itemId}
              href={`${base}&tab=entregas&hito=${h.itemId}`}
              className={cn(
                "flex shrink-0 flex-col rounded-xl border px-3.5 py-2 text-sm transition-colors",
                activo ? "border-brand bg-brand text-white shadow-sm" : "border-line bg-white text-ink hover:border-brand/40",
              )}
            >
              <span className="max-w-[280px] truncate font-semibold">{h.modulo} • {h.title}</span>
              <span className={cn("text-xs", activo ? "text-white/80" : "text-muted")}>
                {h.enviadas === 1 ? "1 entrega" : `${h.enviadas} entregas`} · {h.enviadas - h.corregidas} por corregir
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <section className="rounded-[14px] border border-line bg-white">
          <header className="border-b border-line px-4 py-3">
            <h2 className="font-bold">{entregadas} de {filas.length} estudiantes entregaron</h2>
            {hito.fechaLimite && <p className="mt-0.5 flex items-center gap-1 text-xs text-muted"><CalendarClock className="size-3.5" /> Fecha límite: {formatFechaHora(hito.fechaLimite)}</p>}
          </header>
          <ul className="divide-y divide-line lg:max-h-[calc(100dvh-260px)] lg:overflow-y-auto">
            {filas.map((f) => {
              const est = ESTADO[f.entrega?.estado ?? "sin"];
              return (
                <li key={f.usuarioId}>
                  <button
                    onClick={() => setSel(f.usuarioId)}
                    disabled={!f.entrega}
                    className={cn("flex w-full items-center gap-3 px-4 py-2.5 text-left", f.usuarioId === sel ? "bg-brand-softer" : "hover:bg-slate-50 disabled:hover:bg-transparent")}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{f.nombre}</span>
                      <span className="block truncate text-xs text-muted">{f.correo}</span>
                    </span>
                    {f.entrega?.nota != null && f.entrega.estado !== "Enviada" && <span className="text-sm font-bold">{formatoNota(f.entrega.nota)}</span>}
                    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold", f.enEquipoDe ? "bg-brand-soft text-brand" : est.cls)}>{f.enEquipoDe ? `Con ${f.enEquipoDe}` : est.label}</span>
                  </button>
                </li>
              );
            })}
            {filas.length === 0 && <li className="p-6 text-center text-sm text-muted">No hay estudiantes inscritos.</li>}
          </ul>
        </section>

        <section className="min-w-0">
          {fila?.entrega ? (
            <Correccion key={`${fila.usuarioId}-${fila.entrega.version}-${fila.entrega.estado}`} fila={fila} entrega={fila.entrega} hito={hito} />
          ) : (
            <p className="rounded-[14px] border border-dashed border-line bg-white p-10 text-center text-muted">Elige una entrega de la lista para corregirla.</p>
          )}
        </section>
      </div>
    </main>
  );
}

function Correccion({ fila, entrega, hito }: { fila: FilaEntregaDocente; entrega: EntregaVista; hito: HitoDocente }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const rubrica = hito.rubrica;
  // null = criterio aún sin evaluar.
  const [puntos, setPuntos] = useState<(number | null)[]>(() =>
    rubrica.map((c) => entrega.puntajes?.find((p) => p.criterio === c.criterio)?.puntos ?? null),
  );
  const max = rubrica.reduce((a, c) => a + c.puntos, 0);
  const obtenido = puntos.reduce<number>((a, b) => a + (b ?? 0), 0);
  const faltan = puntos.filter((p) => p === null).length;
  const sugerida = useMemo(() => notaChilena(obtenido, max), [obtenido, max]);
  // La nota guardada sólo cuenta como "a mano" si difiere de la que sugiere la rúbrica.
  const manualInicial = entrega.nota != null && (rubrica.length === 0 || entrega.nota !== sugerida);
  const [nota, setNota] = useState<string>(manualInicial ? formatoNota(entrega.nota!) : "");
  const [notaManual, setNotaManual] = useState(manualInicial);
  const [comentario, setComentario] = useState(entrega.comentarioDocente ?? "");
  const notaFinal = notaManual && nota !== "" ? Number(nota.replace(",", ".")) : sugerida;

  const guardar = (pedirReenvio: boolean) =>
    start(async () => {
      if (faltan) return toast(`Falta evaluar ${faltan === 1 ? "1 criterio" : `${faltan} criterios`} de la rúbrica.`, "error");
      if (!(notaFinal >= 1 && notaFinal <= 7)) return toast("La nota final debe estar entre 1,0 y 7,0.", "error");
      const r = await corregirEntrega({ entregaId: entrega.id, puntos: puntos.map((p) => p ?? 0), nota: notaFinal, comentario, pedirReenvio });
      if (!r.ok) return toast(r.error, "error");
      toast(pedirReenvio ? "Listo: el estudiante puede subir una nueva versión." : "Corrección guardada. El estudiante ya puede verla.", "success");
      router.refresh();
    });

  return (
    <article className="space-y-5 rounded-[14px] border border-line bg-white p-5 sm:p-6">
      <header className="space-y-2">
        <h2 className="text-lg font-bold">{fila.nombre}</h2>
        <a href={conBase(entrega.href)} target="_blank" rel="noopener noreferrer" className="flex w-fit items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-brand hover:bg-brand-softer">
          <FileText className="size-4" /> {entrega.archivoNombre}
          <span className="font-normal text-muted">({formatoBytes(entrega.archivoBytes)})</span>
          <Download className="size-4" />
        </a>
        <p className="text-xs text-muted">
          Versión {entrega.version} · enviada el {formatFechaHora(entrega.enviadaAt)}
          {entrega.atrasada && <span className="ml-1 font-semibold text-danger">· atrasada</span>}
        </p>
        {entrega.equipo && <p className="text-sm"><strong>Equipo:</strong> {entrega.equipo}</p>}
        {entrega.comentarioEstudiante && <blockquote className="rounded-lg bg-slate-50 p-3 text-sm whitespace-pre-line">{entrega.comentarioEstudiante}</blockquote>}
      </header>

      <div className="space-y-3">
        <h3 className="text-sm font-bold">Rúbrica</h3>
        {rubrica.length === 0 && <p className="text-sm text-muted">Esta píldora no tiene rúbrica: pon la nota directamente.</p>}
        {rubrica.map((c, i) => (
          <div key={c.criterio + i} className="rounded-lg border border-line p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold">{c.criterio}</p>
                {c.descripcion && <p className="text-xs text-muted">{c.descripcion}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-1 text-sm">
                <Input
                  type="number" min={0} max={c.puntos} step={0.5}
                  value={puntos[i] ?? ""}
                  placeholder="–"
                  onChange={(e) => setPuntos(puntos.map((p, j) => (j === i ? (e.target.value === "" ? null : Math.min(c.puntos, Math.max(0, Number(e.target.value)))) : p)))}
                  className="h-8 !w-20" aria-label={`Puntos en ${c.criterio}`}
                />
                <span className="whitespace-nowrap text-muted">/ {c.puntos}</span>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {NIVELES.map((n) => {
                const valor = Math.round(c.puntos * n.factor * 2) / 2;
                return (
                  <button
                    key={n.id} type="button"
                    onClick={() => setPuntos(puntos.map((p, j) => (j === i ? valor : p)))}
                    className={cn("rounded-full border px-2.5 py-1 text-xs font-semibold", puntos[i] === valor ? "border-brand bg-brand text-white" : "border-line text-slate-600 hover:bg-slate-50")}
                  >
                    {n.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
        <div className="rounded-lg bg-slate-50 p-3 text-sm">
          <p>Puntaje: <strong>{String(obtenido).replace(".", ",")} de {max}</strong>{faltan > 0 && <span className="text-muted"> (faltan {faltan} criterios)</span>}</p>
          <p>Nota sugerida (60 % de exigencia): <strong>{formatoNota(sugerida)}</strong></p>
        </div>
        <Field label="Nota final (1,0 a 7,0)" hint={notaManual ? "Escrita a mano" : "Se usa la sugerida"}>
          <Input
            inputMode="decimal"
            value={notaManual ? nota : formatoNota(sugerida)}
            onChange={(e) => { setNotaManual(true); setNota(e.target.value); }}
            onBlur={() => { if (nota.trim() === "") setNotaManual(false); }}
          />
        </Field>
      </div>

      <Field label="Comentario para el estudiante">
        <Textarea rows={5} value={comentario} onChange={(e) => setComentario(e.target.value)} placeholder="Qué hicieron bien y qué deben mejorar para el próximo trabajo…" />
      </Field>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => guardar(false)} loading={pending}>
          {entrega.estado === "Corregida" ? <Save className="size-4" /> : <CheckCircle2 className="size-4" />}
          {entrega.estado === "Corregida" ? "Actualizar corrección" : "Guardar corrección"}
        </Button>
        <Button variant="secondary" onClick={() => guardar(true)} disabled={pending}>
          <RotateCcw className="size-4" /> Pedir nueva versión
        </Button>
      </div>
      {entrega.corregidaAt && <p className="text-xs text-muted">Última corrección: {formatFechaHora(entrega.corregidaAt)}</p>}
    </article>
  );
}
