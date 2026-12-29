import { Clapperboard, Play } from "lucide-react";
import { formatTiempo } from "@/lib/intro";
import type { Tutorial } from "@/lib/tutoriales";
import { cn } from "@/lib/utils";
import { conBase } from "@/lib/ruta-base";

export function Miniatura({ tutorial, grande, className }: { tutorial: Tutorial; grande?: boolean; className?: string }) {
  return (
    <span className={cn("group/mini relative block aspect-video overflow-hidden rounded-xl bg-slate-900", className)}>
      {tutorial.portadaUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={conBase(tutorial.portadaUrl)} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-white/50">
          <Clapperboard className={grande ? "size-14" : "size-7"} strokeWidth={1.5} aria-hidden />
        </span>
      )}
      {grande && (
        <span className="absolute bottom-4 left-4 flex size-14 items-center justify-center rounded-full bg-white/95 text-brand shadow-lg">
          <Play className="ml-0.5 size-6 fill-current" aria-hidden />
        </span>
      )}
      {(!grande || tutorial.duracionSeg > 0) && <span className={cn("absolute inline-flex items-center gap-1 rounded-md bg-black/70 font-semibold text-white tabular-nums", grande ? "right-4 bottom-4 px-2 py-1 text-sm" : "right-1.5 bottom-1.5 px-1.5 py-0.5 text-[11px]")}>
        {!grande && <Play className="size-2.5 fill-current" aria-hidden />}
        {tutorial.duracionSeg > 0 && formatTiempo(tutorial.duracionSeg)}
      </span>}
    </span>
  );
}
