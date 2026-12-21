import { Play } from "lucide-react";
import type { Tutorial } from "@/lib/tutoriales";
import { cn } from "@/lib/utils";

export function Miniatura({ tutorial, grande, className }: { tutorial: Tutorial; grande?: boolean; className?: string }) {
  return (
    <span className={cn("group/mini relative block aspect-video overflow-hidden rounded-xl bg-slate-900", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={tutorial.portada} alt="" className="absolute inset-0 size-full object-cover" />
      {grande && (
        <span className="absolute bottom-4 left-4 flex size-14 items-center justify-center rounded-full bg-white/95 text-brand shadow-lg">
          <Play className="ml-0.5 size-6 fill-current" aria-hidden />
        </span>
      )}
      <span className={cn("absolute inline-flex items-center gap-1 rounded-md bg-black/70 font-semibold text-white tabular-nums", grande ? "right-4 bottom-4 px-2 py-1 text-sm" : "right-1.5 bottom-1.5 px-1.5 py-0.5 text-[11px]")}>
        {!grande && <Play className="size-2.5 fill-current" aria-hidden />}
        {tutorial.duracion}
      </span>
    </span>
  );
}
