"use client";

import { useEffect, useState, useTransition } from "react";
import { AlertTriangle, CalendarClock, CheckCircle2, FileText, RotateCcw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { BotonSubir, type ArchivoSubido } from "@/components/ui/subir-archivo";
import { ACCEPT_DOCUMENTO, MAX_ENTREGA, formatoBytes, formatoNota, type Criterio } from "@/lib/archivos";
import { enviarEntrega, miEntrega } from "@/server/actions/entregas";
import type { ProgresoLite } from "@/lib/progress-engine";
import type { EntregaVista } from "@/server/types";
import { cn, formatFechaHora } from "@/lib/utils";

const ESTADO = {
  Enviada: { label: "Entregada, esperando corrección", cls: "bg-brand-soft text-brand" },
  Corregida: { label: "Corregida", cls: "bg-success-soft text-green-800" },
  Reenvio: { label: "Tu docente pidió una nueva versión", cls: "bg-warning-soft text-amber-900" },
} as const;

/** Caja de entrega de un hito: subir archivo, ver estado y, cuando llega, la corrección. */
export function EntregaHito({ itemId, usuarioId, rubrica, fechaLimite, onProgreso }: {
  itemId: number;
  usuarioId: string;
  rubrica: Criterio[];
  fechaLimite: string | null;
  onProgreso: (p: ProgresoLite) => void;
}) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const [entrega, setEntrega] = useState<EntregaVista | null | undefined>(undefined);
  const [archivo, setArchivo] = useState<ArchivoSubido | null>(null);
  const [equipo, setEquipo] = useState("");
  const [comentario, setComentario] = useState("");
  const [editando, setEditando] = useState(false);

  useEffect(() => {
    miEntrega(itemId).then((r) => {
      if (!r.ok) return setEntrega(null);
      setEntrega(r.data);
      setEquipo(r.data?.equipo ?? "");
    });
  }, [itemId]);

  const vencida = !!fechaLimite && new Date(fechaLimite) < new Date();
  const puedeSubir = entrega === null || entrega?.estado === "Reenvio" || (entrega?.estado === "Enviada" && editando);

  const enviar = () =>
    archivo &&
    start(async () => {
      const r = await enviarEntrega({ itemId, url: archivo.url, nombre: archivo.nombre, equipo, comentario });
      if (!r.ok) return toast(r.error, "error");
      setEntrega(r.data.entrega);
      setArchivo(null);
      setComentario("");
      setEditando(false);
      onProgreso(r.data.progreso);
      toast("¡Entrega recibida! Tu docente la revisará.", "success");
    });

  return (
    <section className="mt-8 rounded-xl border-2 border-brand/25 bg-brand-softer/50 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-ink">Entrega del trabajo aplicado</h3>
        {fechaLimite && (
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", vencida ? "bg-danger-soft text-danger" : "bg-white text-slate-600")}>
            <CalendarClock className="size-4" /> Fecha límite: {formatFechaHora(fechaLimite)}
          </span>
        )}
      </div>

      {entrega === undefined && <p className="mt-4 text-sm text-muted">Cargando tu entrega…</p>}

      {entrega && (
        <div className="mt-4 space-y-3 rounded-lg border border-line bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("rounded-full px-3 py-1 text-xs font-bold", ESTADO[entrega.estado].cls)}>{ESTADO[entrega.estado].label}</span>
            {entrega.atrasada && <span className="rounded-full bg-danger-soft px-3 py-1 text-xs font-bold text-danger">Entregada después de la fecha límite</span>}
          </div>
          <a href={entrega.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm font-semibold text-brand hover:underline">
            <FileText className="size-4" /> {entrega.archivoNombre} <span className="font-normal text-muted">({formatoBytes(entrega.archivoBytes)})</span>
          </a>
          <p className="text-xs text-muted">
            Versión {entrega.version} · enviada el {formatFechaHora(entrega.enviadaAt)}
            {entrega.equipo && <> · Equipo: {entrega.equipo}</>}
          </p>

          {entrega.nota !== null && entrega.estado !== "Enviada" && (
            <div className="space-y-3 border-t border-line pt-3">
              <p className="flex items-center gap-2 text-base font-bold">
                <CheckCircle2 className="size-5 text-success" /> Nota: <span className="text-2xl">{formatoNota(entrega.nota)}</span>
              </p>
              {entrega.puntajes && entrega.puntajes.length > 0 && (
                <table className="w-full text-sm">
                  <tbody>
                    {entrega.puntajes.map((p) => (
                      <tr key={p.criterio} className="border-b border-line/70 last:border-0">
                        <td className="py-1.5 pr-3">{p.criterio}</td>
                        <td className="py-1.5 text-right font-semibold whitespace-nowrap">{String(p.puntos).replace(".", ",")} / {p.max}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {entrega.comentarioDocente && (
                <blockquote className="rounded-lg bg-slate-50 p-3 text-sm whitespace-pre-line">{entrega.comentarioDocente}</blockquote>
              )}
            </div>
          )}

          {entrega.estado === "Enviada" && !editando && (
            <Button size="sm" variant="ghost" onClick={() => setEditando(true)}>
              <RotateCcw className="size-4" /> Reemplazar archivo
            </Button>
          )}
        </div>
      )}

      {entrega !== undefined && puedeSubir && (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-slate-600">
            Sube un solo archivo (PDF, Word, PowerPoint, Excel o ZIP, hasta {formatoBytes(MAX_ENTREGA)}). Si trabajan en equipo, basta con que una persona entregue y anote a sus compañeros.
          </p>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-600">Integrantes del equipo (opcional)</span>
            <input value={equipo} onChange={(e) => setEquipo(e.target.value)} maxLength={500} placeholder="Ana Pérez, Luis Rojas…" className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/10" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-slate-600">Comentario para el docente (opcional)</span>
            <textarea value={comentario} onChange={(e) => setComentario(e.target.value)} maxLength={2000} rows={2} className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/10" />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <BotonSubir
              destino={{ tipo: "entrega", itemId }}
              usuarioId={usuarioId}
              accept={ACCEPT_DOCUMENTO}
              max={MAX_ENTREGA}
              onSubido={setArchivo}
              onError={(m) => toast(m, "error")}
            >
              {archivo ? "Cambiar archivo" : "Elegir archivo"}
            </BotonSubir>
            {archivo && <span className="flex min-w-0 items-center gap-1.5 text-sm"><FileText className="size-4 shrink-0 text-brand" /><span className="truncate">{archivo.nombre}</span></span>}
          </div>
          {vencida && <p className="flex items-center gap-1.5 text-xs text-danger"><AlertTriangle className="size-4" /> La fecha límite ya pasó: tu entrega quedará marcada como atrasada.</p>}
          <div className="flex gap-2">
            <Button onClick={enviar} disabled={!archivo} loading={pending} size="lg">
              <Send className="size-4" /> Enviar entrega
            </Button>
            {editando && <Button variant="ghost" size="lg" onClick={() => { setEditando(false); setArchivo(null); }}>Cancelar</Button>}
          </div>
        </div>
      )}

      {rubrica.length > 0 && (
        <details className="mt-5 text-sm">
          <summary className="cursor-pointer font-semibold text-brand">Ver la rúbrica con que se corrige</summary>
          <ul className="mt-2 space-y-1.5">
            {rubrica.map((c) => (
              <li key={c.criterio}><strong>{c.criterio}</strong> ({c.puntos} pts){c.descripcion && <>: {c.descripcion}</>}</li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
