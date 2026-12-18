"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Clapperboard, ListVideo, Play, RotateCcw } from "lucide-react";
import { resolverVideo } from "@/lib/video";
import { formatTiempo, portadaAutomatica, urlConInicio, type CapituloIntro } from "@/lib/intro";
import { cn } from "@/lib/utils";

interface Props {
  url: string | null;
  portada: string | null;
  titulo: string;
  duracionSeg: number | null;
  capitulos: CapituloIntro[];
  /** Mensaje cuando aún no hay video (distinto para el docente y para el estudiante). */
  sinVideo: React.ReactNode;
  /** Avance en % (sólo .mp4, en saltos de 10 % y al terminar). */
  onAvance?: (pct: number) => void;
  /** Acción del cierre del video: "Comenzar MOD-01". */
  siguiente?: { texto: string; href: string } | null;
}

/**
 * Reproductor de la introducción, al estilo de un "tráiler" de curso:
 *  - fachada con portada y botón grande (el video o el iframe sólo se cargan al pulsar Play);
 *  - capítulos clicables que saltan al minuto exacto (mp4, YouTube y Vimeo);
 *  - pantalla de cierre con la siguiente acción cuando el .mp4 termina.
 */
export function VideoIntro({ url, portada, titulo, duracionSeg, capitulos, sinVideo, onAvance, siguiente }: Props) {
  const fuente = resolverVideo(url);
  const [activo, setActivo] = useState(false);
  const [inicio, setInicio] = useState(0);
  const [tiempo, setTiempo] = useState(0);
  const [duracion, setDuracion] = useState(duracionSeg ?? 0);
  const [terminado, setTerminado] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reportado = useRef(0);

  const imagen = portada || portadaAutomatica(url);
  const capituloActual = capitulos.reduce<number>((idx, c, i) => (tiempo >= c.seg ? i : idx), -1);

  const informar = useCallback(
    (pct: number) => {
      const paso = pct >= 90 ? 100 : Math.floor(pct / 10) * 10;
      if (paso > reportado.current) {
        reportado.current = paso;
        onAvance?.(paso);
      }
    },
    [onAvance],
  );

  const irA = (seg: number) => {
    setTerminado(false);
    setTiempo(seg);
    if (fuente.tipo === "archivo") {
      setActivo(true);
      const v = videoRef.current;
      if (v) {
        v.currentTime = seg;
        void v.play();
      } else setInicio(seg);
    } else {
      setInicio(seg);
      setActivo(true);
    }
  };

  // Al montar el <video> tras la fachada, salta al capítulo elegido (si se pulsó uno).
  useEffect(() => {
    const v = videoRef.current;
    if (activo && v && inicio) v.currentTime = inicio;
  }, [activo, inicio]);

  if (fuente.tipo === "invalido") {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.35),transparent_55%),radial-gradient(circle_at_80%_90%,rgba(14,165,233,0.25),transparent_50%)]" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-slate-200">
          <span className="relative flex size-16 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-white/10 [animation-duration:2.4s]" />
            <span className="relative flex size-16 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20">
              <Clapperboard className="size-7" aria-hidden />
            </span>
          </span>
          <div className="max-w-sm text-sm leading-relaxed">{sinVideo}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="group/video relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-950 shadow-2xl shadow-black/40 ring-1 ring-white/10">
        {!activo ? (
          <button
            type="button"
            onClick={() => irA(0)}
            className="absolute inset-0 flex size-full items-center justify-center text-left focus-visible:outline-none"
            aria-label={`Reproducir: ${titulo}`}
          >
            {imagen ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imagen} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover/video:scale-[1.03]" />
            ) : (
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(59,130,246,0.55),transparent_55%),radial-gradient(circle_at_85%_80%,rgba(99,102,241,0.45),transparent_50%)] bg-slate-900" />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/20" />
            <span className="relative flex size-20 items-center justify-center rounded-full bg-white/95 text-brand shadow-xl transition group-hover/video:scale-110 group-focus-visible/video:ring-4 group-focus-visible/video:ring-white/60 sm:size-24">
              <span className="absolute inset-0 animate-ping rounded-full bg-white/40 [animation-duration:2.2s]" aria-hidden />
              <Play className="relative ml-1 size-9 fill-current sm:size-10" aria-hidden />
            </span>
            <span className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3 text-white">
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold tracking-widest text-white/70 uppercase">Video de introducción</span>
                <span className="block truncate text-base font-bold sm:text-lg">{titulo}</span>
              </span>
              {duracion > 0 && <span className="shrink-0 rounded-md bg-black/60 px-2 py-1 text-xs font-semibold tabular-nums">{formatTiempo(duracion)}</span>}
            </span>
          </button>
        ) : fuente.tipo === "archivo" ? (
          <video
            ref={videoRef}
            src={fuente.src}
            poster={imagen ?? undefined}
            controls
            autoPlay
            playsInline
            className="absolute inset-0 size-full bg-black"
            onLoadedMetadata={(e) => setDuracion(Math.round(e.currentTarget.duration) || duracion)}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              setTiempo(v.currentTime);
              if (v.duration) informar((v.currentTime / v.duration) * 100);
            }}
            onPlay={() => setTerminado(false)}
            onEnded={() => {
              informar(100);
              setTerminado(true);
            }}
          >
            Tu navegador no soporta la reproducción de video.
          </video>
        ) : (
          <iframe
            key={inicio}
            src={urlConInicio(fuente.embedUrl, inicio)}
            title={titulo}
            className="absolute inset-0 size-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}

        {terminado && (
          <div className="absolute inset-0 flex animate-fade-in flex-col items-center justify-center gap-4 bg-slate-950/85 p-6 text-center text-white backdrop-blur-sm">
            <p className="text-sm font-semibold tracking-widest text-white/60 uppercase">Fin de la introducción</p>
            <p className="max-w-md text-xl font-bold sm:text-2xl">¿Listo para empezar?</p>
            <div className="flex flex-wrap justify-center gap-3">
              {siguiente && (
                <a href={siguiente.href} className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-brand hover:bg-blue-50">
                  {siguiente.texto} <ArrowRight className="size-4" aria-hidden />
                </a>
              )}
              <button type="button" onClick={() => irA(0)} className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/30 px-5 text-sm font-semibold hover:bg-white/10">
                <RotateCcw className="size-4" aria-hidden /> Volver a ver
              </button>
            </div>
          </div>
        )}
      </div>

      {capitulos.length > 0 && (
        <nav aria-label="Capítulos del video" className="rounded-xl bg-white/5 p-1.5 ring-1 ring-white/10">
          <p className="flex items-center gap-1.5 px-2 pt-1 pb-1.5 text-[11px] font-semibold tracking-wider text-white/60 uppercase">
            <ListVideo className="size-3.5" aria-hidden /> Capítulos
          </p>
          <ol className="scrollbar-thin flex gap-1.5 overflow-x-auto pb-1">
            {capitulos.map((c, i) => {
              const actual = activo && i === capituloActual;
              return (
                <li key={c.seg} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => irA(c.seg)}
                    aria-current={actual ? "true" : undefined}
                    className={cn(
                      "flex max-w-[240px] items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                      actual ? "bg-white text-ink" : "text-white/85 hover:bg-white/10",
                    )}
                  >
                    <span className={cn("rounded px-1.5 py-0.5 text-[11px] font-bold tabular-nums", actual ? "bg-brand text-white" : "bg-white/15")}>{formatTiempo(c.seg)}</span>
                    <span className="truncate font-medium">{c.titulo}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      )}
    </div>
  );
}
