"use client";

import { useRef } from "react";
import { marcarTutorialVisto } from "@/server/actions/tutoriales";
import type { Tutorial } from "@/lib/tutoriales";
import { cn } from "@/lib/utils";
import { conBase } from "@/lib/ruta-base";

/** Reproductor de un tutorial: al llegar al 90 % queda marcado como visto. */
export function VideoTutorial({ tutorial, className }: { tutorial: Tutorial; className?: string }) {
  const marcado = useRef(false);
  return (
    <video
      src={conBase(tutorial.videoUrl)}
      poster={conBase(tutorial.portadaUrl)}
      controls
      playsInline
      preload="metadata"
      aria-label={tutorial.titulo}
      className={cn("aspect-video w-full bg-slate-900", className)}
      onTimeUpdate={(e) => {
        const v = e.currentTarget;
        if (marcado.current || !v.duration || v.currentTime / v.duration < 0.9) return;
        marcado.current = true;
        void marcarTutorialVisto(tutorial.slug).then(
          (r) => { marcado.current = r.ok; },
          () => { marcado.current = false; },
        );
      }}
    >
      Tu navegador no soporta la reproducción de video.
    </video>
  );
}
