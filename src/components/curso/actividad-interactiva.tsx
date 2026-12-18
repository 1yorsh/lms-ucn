"use client";

import { useEffect, useRef } from "react";
import { ExternalLink } from "lucide-react";

/** Muestra un simulador HTML aislado en un iframe y avisa cuando el estudiante lo termina. */
export function ActividadInteractiva({ src, title, onCompletada }: { src: string; title: string; onCompletada?: (puntaje?: number) => void }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const cb = useRef(onCompletada);
  cb.current = onCompletada;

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

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-line bg-slate-50">
        <iframe
          ref={ref}
          src={src}
          title={title}
          className="block h-[80vh] min-h-[620px] w-full"
          sandbox="allow-scripts allow-popups allow-modals"
          loading="lazy"
        />
      </div>
      <p className="text-right text-xs">
        <a href={src} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
          Abrir en pantalla completa <ExternalLink className="size-3.5" />
        </a>
      </p>
    </div>
  );
}
