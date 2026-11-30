"use client";

import { VideoOff } from "lucide-react";
import { resolverVideo } from "@/lib/video";

export function VideoPlayer({ url, title, onEnded }: { url: string | null; title: string; onEnded?: () => void }) {
  const fuente = resolverVideo(url);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
      {fuente.tipo === "youtube" || fuente.tipo === "vimeo" ? (
        <iframe
          src={fuente.embedUrl}
          title={title}
          className="absolute inset-0 size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : fuente.tipo === "archivo" ? (
        <video src={fuente.src} controls playsInline preload="metadata" className="absolute inset-0 size-full" onEnded={onEnded}>
          Tu navegador no soporta la reproducción de video.
        </video>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-300">
          <VideoOff className="size-8" />
          <p className="text-sm">El docente aún no ha cargado el video de esta cápsula.</p>
        </div>
      )}
    </div>
  );
}
