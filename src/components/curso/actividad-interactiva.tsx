"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, LoaderCircle, Maximize2, Minimize2, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { conBase } from "@/lib/ruta-base";

/**
 * Muestra un simulador HTML aislado en un iframe y avisa cuando el estudiante lo termina.
 * La actividad se hace dentro de la página; "Pantalla completa" usa la pantalla completa del
 * navegador sobre el mismo iframe (no se recarga, no se pierde el avance y la nota se guarda igual).
 */
export function ActividadInteractiva({ src: ruta, title, onCompletada }: { src: string; title: string; onCompletada?: (puntaje?: number) => void }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const cb = useRef(onCompletada);
  cb.current = onCompletada;
  const [cargada, setCargada] = useState(false);
  const [lenta, setLenta] = useState(false);
  const [completa, setCompleta] = useState(false);
  const [intento, setIntento] = useState(0);
  // El iframe se crea sólo en el navegador, para no perder su evento onLoad antes de la hidratación.
  const [montado, setMontado] = useState(false);
  // Las actividades del propio sitio necesitan su origen real: sin él, el navegador las trata como
  // de otro sitio y puede bloquear su hoja de estilos y su motor (se veían en blanco en producción).
  const propia = ruta.startsWith("/actividades/");
  const src = conBase(ruta);
  useEffect(() => setMontado(true), []);

  useEffect(() => {
    const oir = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return;
      if (e.data && typeof e.data === "object" && e.data.tipo === "lms-actividad-completada") {
        const p = Number(e.data.puntaje);
        cb.current?.(Number.isFinite(p) ? p : undefined);
      }
    };
    window.addEventListener("message", oir);
    return () => window.removeEventListener("message", oir);
  }, []);

  // Nueva actividad o reintento: mostrar "cargando" y ofrecer reintentar si demora.
  useEffect(() => {
    setCargada(false);
    setLenta(false);
    const t = setTimeout(() => setLenta(true), 8000);
    return () => clearTimeout(t);
  }, [src, intento]);

  useEffect(() => {
    const cambio = () => setCompleta(!!caja.current && document.fullscreenElement === caja.current);
    document.addEventListener("fullscreenchange", cambio);
    return () => document.removeEventListener("fullscreenchange", cambio);
  }, []);

  const entrar = async () => {
    try {
      if (!caja.current?.requestFullscreen) throw new Error("sin pantalla completa");
      await caja.current.requestFullscreen();
    } catch {
      // Navegadores sin pantalla completa para elementos (p. ej. iPhone): se abre en otra pestaña.
      window.open(src, "_blank", "noopener,noreferrer");
    }
  };
  const salir = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-end text-xs">
        <button type="button" onClick={entrar} className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
          Pantalla completa (opcional) <Maximize2 className="size-3.5" />
        </button>
      </div>
      <div
        ref={caja}
        className={cn("relative overflow-hidden border border-line bg-slate-50", completa ? "flex h-full w-full flex-col bg-white" : "rounded-xl")}
      >
        {completa && (
          <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-2">
            <p className="truncate text-sm font-semibold text-ink">{title}</p>
            <button
              type="button"
              onClick={salir}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line px-3 py-1.5 text-sm font-medium text-brand hover:bg-brand-softer"
            >
              <Minimize2 className="size-4" /> Salir de pantalla completa
            </button>
          </div>
        )}
        {montado && (
          <iframe
            key={intento}
            ref={ref}
            src={src}
            title={title}
            onLoad={() => setCargada(true)}
            className={cn("block w-full", completa ? "flex-1" : "h-[80vh] min-h-[620px]")}
            sandbox={propia ? "allow-scripts allow-same-origin allow-popups allow-modals" : "allow-scripts allow-popups allow-modals"}
          />
        )}
        {!cargada && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-50 text-sm text-muted">
            <LoaderCircle className="size-6 animate-spin text-brand" />
            <span>Cargando actividad…</span>
            {lenta && (
              <span className="flex flex-col items-center gap-2 text-center">
                Está tardando más de lo normal.
                <span className="flex gap-3">
                  <button type="button" onClick={() => setIntento((n) => n + 1)} className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
                    <RotateCw className="size-3.5" /> Reintentar
                  </button>
                  <a href={src} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
                    Abrir en otra pestaña <ExternalLink className="size-3.5" />
                  </a>
                </span>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
