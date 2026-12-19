"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, MessagesSquare } from "lucide-react";
import { HiloPregunta } from "@/components/preguntas/hilo-pregunta";
import type { PreguntaDocente, PreguntaVista } from "@/server/types";
import { etiquetaModulo } from "@/lib/utils";

/** Pestaña "Preguntas" del Panel Docente: dudas pendientes de todo el curso y las últimas respondidas. */
export function PreguntasCurso({ pendientes: iniciales, respondidas: respondidasIniciales }: { pendientes: PreguntaDocente[]; respondidas: PreguntaDocente[] }) {
  const [pendientes, setPendientes] = useState(iniciales);
  const [respondidas, setRespondidas] = useState(respondidasIniciales);

  // Al responder, la pregunta pasa de "pendientes" a "respondidas" (y al revés si se borra la respuesta).
  const actualizar = (p: PreguntaVista) => {
    const previa = [...pendientes, ...respondidas].find((x) => x.id === p.id);
    if (!previa) return;
    const nueva: PreguntaDocente = { ...p, pildora: previa.pildora };
    setPendientes((l) => (p.respondida ? l.filter((x) => x.id !== p.id) : l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? nueva : x)) : [...l, nueva]));
    setRespondidas((l) => (!p.respondida ? l.filter((x) => x.id !== p.id) : l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? nueva : x)) : [nueva, ...l]));
  };
  const quitar = (id: number) => {
    setPendientes((l) => l.filter((x) => x.id !== id));
    setRespondidas((l) => l.filter((x) => x.id !== id));
  };

  const lista = (items: PreguntaDocente[]) => (
    <ul className="space-y-3">
      {items.map((p) => (
        <HiloPregunta
          key={p.id}
          pregunta={p}
          moderador
          onCambio={actualizar}
          onBorrada={quitar}
          encabezado={
            <p className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line pb-2 text-xs text-muted">
              <span className="font-semibold text-brand">{etiquetaModulo(p.pildora.moduloCodigo, p.pildora.moduloOrden)}</span>
              <span>{p.pildora.leccion}</span>
              <span aria-hidden>›</span>
              <span className="font-medium text-ink">{p.pildora.title}</span>
              <Link
                href={`/curso?modulo=${p.pildora.moduloId}&item=${p.pildora.id}`}
                className="ml-auto inline-flex items-center gap-1 font-semibold text-brand hover:underline"
              >
                Ver píldora <ExternalLink className="size-3" />
              </Link>
            </p>
          }
        />
      ))}
    </ul>
  );

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 space-y-8 p-4 sm:p-6">
      <section>
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <MessagesSquare className="size-5 text-brand" /> Esperan tu respuesta ({pendientes.length})
        </h2>
        <p className="mt-1 mb-4 text-sm text-muted">Lo que respondas aparece bajo la píldora, a la vista de todo el curso.</p>
        {pendientes.length > 0 ? (
          lista(pendientes)
        ) : (
          <p className="flex items-center justify-center gap-2 rounded-xl border border-line bg-white p-8 text-sm text-muted">
            <CheckCircle2 className="size-5 text-success" /> No hay preguntas pendientes.
          </p>
        )}
      </section>
      {respondidas.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-bold">Respondidas recientemente</h2>
          {lista(respondidas)}
        </section>
      )}
    </main>
  );
}
