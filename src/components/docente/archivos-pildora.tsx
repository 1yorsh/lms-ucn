"use client";

import { FileText, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { BotonSubir } from "@/components/ui/subir-archivo";
import { ACCEPT_DOCUMENTO, MAX_DOCUMENTO, formatoBytes, type Adjunto, type Criterio } from "@/lib/archivos";
import { Field, Input, Textarea, Toggle } from "./form-fields";

/** Archivos descargables de la píldora (PDF, PPT, plantillas…) que el docente sube desde su computador. */
export function EditorAdjuntos({ cursoId, value, onChange }: { cursoId: number; value: Adjunto[]; onChange: (v: Adjunto[]) => void }) {
  const toast = useToast();
  return (
    <div className="space-y-2 rounded-xl border border-line p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600">Archivos para descargar (opcional)</span>
        <BotonSubir
          destino={{ tipo: "contenido", cursoId }}
          accept={ACCEPT_DOCUMENTO}
          max={MAX_DOCUMENTO}
          size="sm"
          onSubido={(a) => { onChange([...value, a]); toast("Archivo subido. Recuerda guardar la píldora.", "success"); }}
          onError={(m) => toast(m, "error")}
        >
          Subir archivo
        </BotonSubir>
      </div>
      {value.length === 0 ? (
        <p className="text-[11px] text-muted">PDF, Word, PowerPoint, Excel, imágenes o ZIP, hasta {formatoBytes(MAX_DOCUMENTO)}. El estudiante los verá al final de la píldora.</p>
      ) : (
        <ul className="space-y-1.5">
          {value.map((a, i) => (
            <li key={a.url} className="flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-sm">
              <FileText className="size-4 shrink-0 text-brand" />
              <Input
                value={a.nombre}
                onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, nombre: e.target.value } : x)))}
                className="h-8 min-w-0 flex-1 border-transparent bg-transparent px-1"
                aria-label="Nombre que verá el estudiante"
              />
              <span className="shrink-0 text-[11px] text-muted">{formatoBytes(a.bytes)}</span>
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="rounded p-1 text-slate-400 hover:bg-danger-soft hover:text-danger" aria-label={`Quitar ${a.nombre}`}>
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** ISO → valor de <input type="datetime-local"> en la hora del navegador. */
const aLocal = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

/** Configura si la lectura pide un archivo al estudiante (hitos) y con qué rúbrica se corrige. */
export function EditorEntrega({ activa, onActiva, rubrica, onRubrica, fechaLimite, onFechaLimite, entregas }: {
  activa: boolean;
  onActiva: (v: boolean) => void;
  rubrica: Criterio[];
  onRubrica: (v: Criterio[]) => void;
  fechaLimite: string | null;
  onFechaLimite: (v: string | null) => void;
  entregas: number;
}) {
  const total = rubrica.reduce((a, c) => a + (Number(c.puntos) || 0), 0);
  const cambiar = (i: number, cambio: Partial<Criterio>) => onRubrica(rubrica.map((c, j) => (j === i ? { ...c, ...cambio } : c)));

  return (
    <div className="space-y-3 rounded-xl border border-line p-3">
      <Toggle
        checked={activa}
        onChange={(v) => { onActiva(v); if (v && rubrica.length === 0) onRubrica([{ criterio: "", descripcion: "", puntos: 25 }]); }}
        label="Pide entrega de archivo"
        hint={entregas ? `Ya hay ${entregas === 1 ? "1 entrega" : `${entregas} entregas`}. Las correcciones se hacen en la pestaña Entregas.` : "Para los hitos: el estudiante sube su archivo y tú lo corriges en la pestaña Entregas."}
      />
      {activa && (
        <>
          <Field label="Fecha límite (opcional)" hint="Se puede entregar después, pero queda marcada como atrasada.">
            <Input type="datetime-local" value={aLocal(fechaLimite)} onChange={(e) => onFechaLimite(e.target.value ? new Date(e.target.value).toISOString() : null)} />
          </Field>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600">Rúbrica ({total} puntos en total)</p>
            {rubrica.map((c, i) => (
              <div key={i} className="space-y-1.5 rounded-lg bg-slate-50 p-2.5">
                <div className="flex gap-2">
                  <Input value={c.criterio} onChange={(e) => cambiar(i, { criterio: e.target.value })} placeholder="Criterio (ej. Evidencia)" className="h-9 flex-1" />
                  <Input type="number" min={1} max={100} value={c.puntos} onChange={(e) => cambiar(i, { puntos: Number(e.target.value) })} className="h-9 w-20" aria-label="Puntos" />
                  <button type="button" onClick={() => onRubrica(rubrica.filter((_, j) => j !== i))} className="rounded p-1 text-slate-400 hover:bg-danger-soft hover:text-danger" aria-label="Quitar criterio">
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <Textarea rows={2} value={c.descripcion} onChange={(e) => cambiar(i, { descripcion: e.target.value })} placeholder="Logrado cuando…" className="text-xs" />
              </div>
            ))}
            <Button type="button" size="sm" variant="ghost" onClick={() => onRubrica([...rubrica, { criterio: "", descripcion: "", puntos: 25 }])}>
              <Plus className="size-4" /> Agregar criterio
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
