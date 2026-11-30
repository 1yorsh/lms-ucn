"use client";

import { useState, useTransition } from "react";
import { ArrowRight, Check, RotateCcw, X, Trophy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useToast } from "@/components/ui/toast";
import { enviarQuiz, validarRespuesta } from "@/server/actions/progreso";
import type { ProgresoLite } from "@/lib/progress-engine";
import type { Opcion } from "@/lib/quiz";
import { cn } from "@/lib/utils";
import type { ItemCurso } from "@/server/types";

type Feedback = { elegida: Opcion; correcta: boolean; respuestaCorrecta: Opcion; fb: string };
type Fase = "intro" | "pregunta" | "resultado";

export function QuizEngine({ item, progreso, onProgreso }: { item: ItemCurso; progreso: ProgresoLite | null; onProgreso: (p: ProgresoLite) => void }) {
  const toast = useToast();
  const preguntas = item.preguntas;
  const [fase, setFase] = useState<Fase>(progreso?.completado ? "intro" : "pregunta");
  const [idx, setIdx] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<number, Opcion>>({});
  const [feedback, setFeedback] = useState<Record<number, Feedback>>({});
  const [resultado, setResultado] = useState<{ nota: number; aciertos: number; total: number } | null>(null);
  const [validando, startValidar] = useTransition();
  const [guardando, startGuardar] = useTransition();

  const p = preguntas[idx];
  const fbActual = p ? feedback[p.num] : undefined;
  const aciertos = Object.values(feedback).filter((f) => f.correcta).length;
  const esUltima = idx === preguntas.length - 1;

  const reiniciar = () => {
    setIdx(0);
    setRespuestas({});
    setFeedback({});
    setResultado(null);
    setFase("pregunta");
  };

  const responder = (op: Opcion) => {
    if (fbActual || validando) return;
    startValidar(async () => {
      const r = await validarRespuesta(item.id, p.num, op);
      if (!r.ok) return toast(r.error, "error");
      const nuevas = { ...respuestas, [p.num]: op };
      setRespuestas(nuevas);
      setFeedback((f) => ({ ...f, [p.num]: { elegida: op, ...r.data } }));
      // Guardado automático al responder la última pregunta
      if (Object.keys(nuevas).length === preguntas.length) {
        startGuardar(async () => {
          const s = await enviarQuiz(item.id, nuevas);
          if (!s.ok) return toast(s.error, "error");
          setResultado({ nota: s.data.nota, aciertos: s.data.aciertos, total: s.data.total });
          onProgreso(s.data.progreso);
        });
      }
    });
  };

  if (fase === "intro") {
    return (
      <div className="rounded-xl border border-line bg-slate-50/60 p-6 text-center">
        <Trophy className="mx-auto size-8 text-success" />
        <p className="mt-2 font-semibold">Ya completaste esta tarea de práctica</p>
        <p className="text-sm text-muted">
          Tu mejor nota: <strong className="text-ink">{Math.round(progreso?.puntajeActividad ?? 0)}%</strong> · {preguntas.length} preguntas
        </p>
        <Button variant="secondary" className="mt-4" onClick={reiniciar}>
          <RotateCcw className="size-4" /> Volver a intentar
        </Button>
      </div>
    );
  }

  if (fase === "resultado" && resultado) {
    const aprobado = resultado.nota >= 60;
    return (
      <div className="animate-slide-up rounded-xl border border-line p-6 text-center sm:p-10">
        <div className={cn("mx-auto flex size-28 items-center justify-center rounded-full border-8 text-3xl font-bold", aprobado ? "border-success/25 text-success" : "border-warning/30 text-warning")}>
          {resultado.nota}%
        </div>
        <p className="mt-4 text-lg font-bold">{aprobado ? "¡Muy bien hecho!" : "Sigue practicando"}</p>
        <p className="text-sm text-muted">
          Respondiste correctamente {resultado.aciertos} de {resultado.total} preguntas. Tu resultado quedó guardado.
        </p>
        <Button variant="secondary" className="mt-5" onClick={reiniciar}>
          <RotateCcw className="size-4" /> Reintentar
        </Button>
      </div>
    );
  }

  if (!p) return null;
  const opciones: [Opcion, string][] = [["A", p.opA], ["B", p.opB], ["C", p.opC]];

  return (
    <section className="rounded-xl border border-line p-5 sm:p-7" aria-live="polite">
      <div className="mb-5 flex items-center justify-between gap-4 text-sm">
        <span className="font-semibold text-brand">Pregunta {idx + 1} de {preguntas.length}</span>
        <span className="text-muted">Aciertos: <strong className="text-ink">{aciertos}</strong></span>
      </div>
      <ProgressBar value={((idx + (fbActual ? 1 : 0)) / preguntas.length) * 100} className="mb-6 h-1.5" />

      <h3 key={p.num} className="animate-fade-in text-lg leading-snug font-semibold text-ink">{p.preg}</h3>

      <div className="mt-5 space-y-3">
        {opciones.map(([letra, texto]) => {
          const elegida = fbActual?.elegida === letra;
          const esCorrecta = fbActual?.respuestaCorrecta === letra;
          return (
            <button
              key={letra}
              onClick={() => responder(letra)}
              disabled={!!fbActual || validando}
              className={cn(
                "flex w-full items-center gap-4 rounded-xl border-2 px-4 py-3.5 text-left transition-all",
                !fbActual && "border-line hover:border-brand hover:bg-brand-softer disabled:opacity-70",
                fbActual && esCorrecta && "border-success bg-success-soft",
                fbActual && elegida && !esCorrecta && "border-danger bg-danger-soft",
                fbActual && !elegida && !esCorrecta && "border-line opacity-60",
              )}
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  !fbActual && "bg-slate-100 text-slate-600",
                  fbActual && esCorrecta && "bg-success text-white",
                  fbActual && elegida && !esCorrecta && "bg-danger text-white",
                  fbActual && !elegida && !esCorrecta && "bg-slate-100 text-slate-400",
                )}
              >
                {fbActual && esCorrecta ? <Check className="size-4" strokeWidth={3} /> : fbActual && elegida ? <X className="size-4" strokeWidth={3} /> : letra}
              </span>
              <span className="text-[15px] text-ink">{texto}</span>
            </button>
          );
        })}
      </div>

      {fbActual && (
        <div
          className={cn(
            "mt-5 animate-slide-up rounded-xl border px-4 py-3 text-sm",
            fbActual.correcta ? "border-success/30 bg-success-soft text-green-900" : "border-danger/30 bg-danger-soft text-red-900",
          )}
        >
          <p className="font-bold">{fbActual.correcta ? "¡Correcto!" : `Incorrecto. La respuesta correcta es la ${fbActual.respuestaCorrecta}.`}</p>
          {fbActual.fb && <p className="mt-1">{fbActual.fb}</p>}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        {fbActual && !esUltima && (
          <Button onClick={() => setIdx((i) => i + 1)}>
            Siguiente pregunta <ArrowRight className="size-4" />
          </Button>
        )}
        {fbActual && esUltima && (
          <Button onClick={() => setFase("resultado")} disabled={guardando || !resultado}>
            {guardando ? <><Loader2 className="size-4 animate-spin" /> Guardando…</> : <>Ver resultado <ArrowRight className="size-4" /></>}
          </Button>
        )}
      </div>
    </section>
  );
}
