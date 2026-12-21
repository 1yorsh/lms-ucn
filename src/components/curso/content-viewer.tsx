"use client";

import { useEffect, useRef, useTransition } from "react";
import { ArrowRight, CheckCircle2, BookOpen, PlayCircle, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { iniciarActividad, marcarCompletado } from "@/server/actions/progreso";
import type { ProgresoLite } from "@/lib/progress-engine";
import { formatFechaHora, TIPO_LABEL_LARGO } from "@/lib/utils";
import type { ItemCurso } from "@/server/types";
import { VideoPlayer } from "./video-player";
import { QuizEngine } from "./quiz-engine";
import { ActividadInteractiva } from "./actividad-interactiva";
import { resolverActividad } from "@/lib/actividad";
import { ListaAdjuntos } from "./adjuntos";
import { EntregaHito } from "./entrega-hito";

const ICONO = { Video: PlayCircle, Lectura: BookOpen, ActividadHTML: PenLine };

interface Props {
  item: ItemCurso;
  usuarioId: string;
  progreso: ProgresoLite | null;
  haySiguiente: boolean;
  onSiguiente: () => void;
  onProgreso: (p: ProgresoLite) => void;
}

export function ContentViewer({ item, usuarioId, progreso, haySiguiente, onSiguiente, onProgreso }: Props) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const completado = !!progreso?.completado;
  const Icono = ICONO[item.tipoContenido];
  const esQuiz = item.tipoContenido === "ActividadHTML" && item.preguntas.length > 0;
  const simulador = item.tipoContenido === "ActividadHTML" ? resolverActividad(item.urlVideo) : null;
  // Las actividades propias (/actividades/…) avisan solas al terminar; las externas se marcan a mano.
  const autoCompleta = !!simulador?.startsWith("/actividades/") && !esQuiz;
  // Las píldoras con entrega se completan al enviar el archivo, o a mano si entregó otro integrante del equipo.
  const conEntrega = !!item.entrega;

  // Al abrir un simulador propio, el servidor entrega un ticket firmado que acompaña a la nota.
  const ticket = useRef<string | undefined>(undefined);
  useEffect(() => {
    ticket.current = undefined;
    if (!autoCompleta) return;
    let vigente = true;
    void iniciarActividad(item.id).then((r) => {
      if (vigente && r.ok) ticket.current = r.data;
    });
    return () => {
      vigente = false;
    };
  }, [item.id, autoCompleta]);

  const completar = (puntaje?: number) =>
    start(async () => {
      const r = await marcarCompletado(item.id, puntaje, puntaje != null ? ticket.current : undefined);
      if (!r.ok) return toast(r.error, "error");
      onProgreso(r.data);
      toast(puntaje != null ? `¡Actividad completada! Nota: ${Math.round(puntaje)}%` : "¡Píldora completada!", "success");
    });

  const textoBoton = conEntrega ? "Marcar como leída (otro integrante entrega por el equipo)" : item.tipoContenido === "Lectura" ? "Marcar lectura como completada" : item.tipoContenido === "Video" ? "Marcar como completado" : "Marcar actividad como completada";

  return (
    <article className="mx-auto max-w-5xl animate-fade-in overflow-hidden rounded-[14px] border border-line bg-white shadow-sm">
      {/* Cabecera */}
      <header className="flex flex-col gap-4 border-b border-line bg-brand-softer px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-medium text-brand">
            <Icono className="size-4" /> {TIPO_LABEL_LARGO[item.tipoContenido]} • {item.duracionMin} min
          </p>
          <h2 className="mt-1 text-xl leading-tight font-bold text-ink sm:text-2xl">{item.title}</h2>
        </div>
        <Button onClick={onSiguiente} disabled={!haySiguiente} className="shrink-0" size="lg">
          {haySiguiente ? "Ir al siguiente elemento" : "Fin del módulo"}
        </Button>
      </header>

      {/* Cuerpo dinámico */}
      <div className="px-5 py-6 sm:px-8 sm:py-8">
        {item.tipoContenido === "Video" && (
          <div className="space-y-6">
            <VideoPlayer url={item.urlVideo} title={item.title} onEnded={!completado ? () => completar() : undefined} />
            {item.contenidoHtml && <div className="prose-lms" dangerouslySetInnerHTML={{ __html: item.contenidoHtml }} />}
          </div>
        )}

        {item.tipoContenido === "Lectura" && (
          <div className="prose-lms mx-auto" dangerouslySetInnerHTML={{ __html: item.contenidoHtml || "<p>Contenido en preparación.</p>" }} />
        )}

        {item.tipoContenido === "ActividadHTML" && (
          <div className="space-y-6">
            {item.contenidoHtml && <div className="prose-lms" dangerouslySetInnerHTML={{ __html: item.contenidoHtml }} />}
            {simulador && <ActividadInteractiva src={simulador} title={item.title} onCompletada={!esQuiz ? completar : undefined} />}
            {esQuiz && <QuizEngine item={item} progreso={progreso} onProgreso={onProgreso} />}
          </div>
        )}

        <ListaAdjuntos adjuntos={item.adjuntos} />

        {item.entrega && (
          <EntregaHito itemId={item.id} usuarioId={usuarioId} rubrica={item.entrega.rubrica} fechaLimite={item.entrega.fechaLimite} onProgreso={onProgreso} />
        )}

        {!completado && autoCompleta && (
          <p className="mt-6 border-t border-line pt-5 text-center text-sm text-muted">
            Esta actividad se marca como completada sola cuando la terminas, y tu nota queda guardada.
          </p>
        )}

        {!completado && !esQuiz && !autoCompleta && (
          <div className="mt-8 flex justify-center border-t border-line pt-6">
            <Button onClick={() => completar()} loading={pending} size="lg" variant={conEntrega ? "secondary" : "primary"} className="h-auto min-h-12 py-2 text-center">
              <CheckCircle2 className="size-5" /> {textoBoton}
            </Button>
          </div>
        )}
      </div>

      {/* Barra inferior de estado */}
      {completado && (
        <footer className="flex animate-slide-up flex-col gap-3 border-t border-success/20 bg-success-soft/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="flex items-center gap-2 font-semibold text-green-800">
            <CheckCircle2 className="size-5" />
            ¡Completado! ({formatFechaHora(progreso!.fechaCompletado)})
            {progreso!.puntajeActividad !== null && <span className="ml-1 rounded-full bg-white/70 px-2 py-0.5 text-xs">Nota: {Math.round(progreso!.puntajeActividad)}%</span>}
          </p>
          {haySiguiente && (
            <Button onClick={onSiguiente} size="lg">
              Siguiente elemento <ArrowRight className="size-4" />
            </Button>
          )}
        </footer>
      )}
    </article>
  );
}
