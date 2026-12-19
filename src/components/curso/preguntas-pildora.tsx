"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, MessagesSquare, RefreshCw } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { CajaTexto, HiloPregunta } from "@/components/preguntas/hilo-pregunta";
import { listarPreguntas, preguntar } from "@/server/actions/preguntas";
import type { PreguntaVista } from "@/server/types";

/**
 * Espacio de preguntas bajo la píldora: el estudiante pregunta, el docente responde,
 * y todo el curso ve las dudas con sus respuestas.
 */
export function PreguntasPildora({ itemId }: { itemId: number }) {
  const toast = useToast();
  const [preguntas, setPreguntas] = useState<PreguntaVista[] | null>(null);
  const [moderador, setModerador] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    const r = await listarPreguntas(itemId);
    setCargando(false);
    if (!r.ok) return setError(r.error);
    setError(null);
    setPreguntas(r.data.preguntas);
    setModerador(r.data.moderador);
  }, [itemId]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const actualizar = (p: PreguntaVista) => setPreguntas((prev) => prev?.map((x) => (x.id === p.id ? p : x)) ?? [p]);
  const quitar = (id: number) => setPreguntas((prev) => prev?.filter((x) => x.id !== id) ?? []);
  const pendientes = preguntas?.filter((p) => !p.respondida).length ?? 0;

  return (
    <section className="mx-auto mt-6 max-w-5xl rounded-[14px] border border-line bg-white shadow-sm" aria-labelledby="preguntas-titulo">
      <header className="flex items-center gap-3 border-b border-line px-5 py-4 sm:px-8">
        <MessagesSquare className="size-5 text-brand" />
        <div className="mr-auto">
          <h3 id="preguntas-titulo" className="font-bold text-ink">
            Preguntas sobre esta píldora{preguntas && preguntas.length > 0 ? ` (${preguntas.length})` : ""}
          </h3>
          <p className="text-xs text-muted">
            {moderador
              ? pendientes > 0
                ? `${pendientes} esperan tu respuesta. Lo que respondas lo ve todo el curso.`
                : "Lo que respondas lo ve todo el curso."
              : "Tu pregunta y la respuesta del docente quedan a la vista de todo el curso."}
          </p>
        </div>
        <button type="button" onClick={() => void cargar()} disabled={cargando} className="rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-ink" title="Actualizar">
          <RefreshCw className={cargando ? "size-4 animate-spin" : "size-4"} />
        </button>
      </header>

      <div className="space-y-4 px-5 py-5 sm:px-8">
        {!moderador && (
          <CajaTexto
            placeholder="¿Algo no quedó claro? Escribe tu pregunta…"
            boton="Publicar pregunta"
            onEnviar={async (texto) => {
              const r = await preguntar(itemId, texto);
              if (!r.ok) {
                toast(r.error, "error");
                return false;
              }
              setPreguntas((prev) => [r.data, ...(prev ?? [])]);
              toast("Pregunta publicada. La respuesta del docente aparecerá aquí mismo.", "success");
              return true;
            }}
          />
        )}

        {error && <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-red-900">{error}</p>}
        {!preguntas && !error && (
          <p className="flex items-center justify-center gap-2 py-4 text-sm text-muted">
            <Loader2 className="size-4 animate-spin" /> Cargando preguntas…
          </p>
        )}
        {preguntas?.length === 0 && (
          <p className="py-2 text-center text-sm text-muted">
            {moderador ? "Aún no hay preguntas en esta píldora." : "Aún no hay preguntas. ¡Sé el primero en preguntar!"}
          </p>
        )}
        {preguntas && preguntas.length > 0 && (
          <ul className="space-y-3">
            {preguntas.map((p) => (
              <HiloPregunta key={p.id} pregunta={p} moderador={moderador} onCambio={actualizar} onBorrada={quitar} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
