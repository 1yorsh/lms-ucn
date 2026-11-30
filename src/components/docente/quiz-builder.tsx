"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Braces, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { quizSchema, type Opcion, type Pregunta } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import { Field, Input, Textarea } from "./form-fields";

const vacia = (num: number): Pregunta => ({ num, preg: "", opA: "", opB: "", opC: "", ok: "A", fb: "" });

/** Constructor visual de quizzes: edita preguntas y serializa a datos_json. */
export function QuizBuilder({ value, onChange }: { value: Pregunta[]; onChange: (v: Pregunta[]) => void }) {
  const toast = useToast();
  const [verJson, setVerJson] = useState(false);
  const [importar, setImportar] = useState<string | null>(null);

  const renumerar = (arr: Pregunta[]) => arr.map((p, i) => ({ ...p, num: i + 1 }));
  const actualizar = (i: number, patch: Partial<Pregunta>) => onChange(value.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const quitar = (i: number) => onChange(renumerar(value.filter((_, j) => j !== i)));
  const mover = (i: number, d: -1 | 1) => {
    const arr = [...value];
    const k = i + d;
    if (k < 0 || k >= arr.length) return;
    [arr[i], arr[k]] = [arr[k], arr[i]];
    onChange(renumerar(arr));
  };

  const aplicarImport = () => {
    try {
      const parsed = quizSchema.parse(JSON.parse(importar ?? ""));
      onChange(renumerar(parsed));
      setImportar(null);
      toast(`Se importaron ${parsed.length} preguntas.`, "success");
    } catch {
      toast('JSON inválido. Formato esperado: [{"num":1,"preg":"…","opA":"…","opB":"…","opC":"…","ok":"A","fb":"…"}]', "error");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold">Preguntas del quiz <span className="font-normal text-muted">({value.length})</span></p>
        <div className="flex gap-1.5">
          <Button type="button" size="sm" variant="ghost" onClick={() => setImportar(importar === null ? "" : null)}>
            <Upload className="size-3.5" /> Importar JSON
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setVerJson((v) => !v)}>
            <Braces className="size-3.5" /> {verJson ? "Ocultar" : "Ver"} JSON
          </Button>
        </div>
      </div>

      {importar !== null && (
        <div className="space-y-2 rounded-xl border border-dashed border-brand/40 bg-brand-softer p-3">
          <Textarea rows={4} value={importar} onChange={(e) => setImportar(e.target.value)} placeholder="Pega aquí el JSON de preguntas (por ejemplo, el campo DatosJSON de SharePoint)" className="font-mono text-xs" />
          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => setImportar(null)}>Cancelar</Button>
            <Button type="button" size="sm" onClick={aplicarImport}>Reemplazar preguntas</Button>
          </div>
        </div>
      )}

      {verJson && (
        <pre className="scrollbar-thin max-h-56 overflow-auto rounded-xl bg-slate-900 p-3 text-[11px] leading-relaxed text-slate-100">{JSON.stringify(value, null, 2)}</pre>
      )}

      {value.map((p, i) => (
        <div key={i} className="space-y-3 rounded-xl border border-line bg-slate-50/50 p-4">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-brand px-2 py-0.5 text-xs font-bold text-white">P{i + 1}</span>
            <div className="flex gap-0.5">
              <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} className="rounded p-1.5 text-muted hover:bg-white disabled:opacity-30" aria-label="Subir pregunta"><ArrowUp className="size-4" /></button>
              <button type="button" onClick={() => mover(i, 1)} disabled={i === value.length - 1} className="rounded p-1.5 text-muted hover:bg-white disabled:opacity-30" aria-label="Bajar pregunta"><ArrowDown className="size-4" /></button>
              <button type="button" onClick={() => quitar(i)} className="rounded p-1.5 text-danger hover:bg-danger-soft" aria-label="Eliminar pregunta"><Trash2 className="size-4" /></button>
            </div>
          </div>
          <Field label="Enunciado">
            <Textarea rows={2} value={p.preg} onChange={(e) => actualizar(i, { preg: e.target.value })} placeholder="¿Qué representa…?" />
          </Field>
          <div className="grid gap-2 sm:grid-cols-3">
            {(["A", "B", "C"] as Opcion[]).map((l) => (
              <Field key={l} label={`Opción ${l}`}>
                <Input
                  value={p[`op${l}` as "opA"]}
                  onChange={(e) => actualizar(i, { [`op${l}`]: e.target.value } as Partial<Pregunta>)}
                  className={cn(p.ok === l && "border-success/50 bg-success-soft/30")}
                />
              </Field>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
            <Field label="Respuesta correcta">
              <div className="flex h-10 overflow-hidden rounded-lg border border-line bg-white">
                {(["A", "B", "C"] as Opcion[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => actualizar(i, { ok: l })}
                    className={cn("w-11 text-sm font-bold transition-colors", p.ok === l ? "bg-success text-white" : "text-slate-500 hover:bg-slate-50")}
                    aria-pressed={p.ok === l}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Retroalimentación (fb)">
              <Input value={p.fb} onChange={(e) => actualizar(i, { fb: e.target.value })} placeholder="Explica por qué la respuesta es correcta" />
            </Field>
          </div>
        </div>
      ))}

      <Button type="button" variant="secondary" className="w-full border-dashed" onClick={() => onChange([...value, vacia(value.length + 1)])}>
        <Plus className="size-4" /> Agregar pregunta P{value.length + 1}
      </Button>
    </div>
  );
}
