"use client";

import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";
import { CirclePlay } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { VideoTutorial } from "./video-tutorial";
import { formatTiempo } from "@/lib/intro";
import type { Tutorial } from "@/lib/tutoriales";

/** Franja bajo el encabezado del panel con los tutoriales de la pestaña abierta. */
export function AyudaPestana({ tutoriales }: { tutoriales: Tutorial[] }) {
  const [abierto, setAbierto] = useState<Tutorial | null>(null);
  if (!tutoriales.length) return null;
  return (
    <>
      <div className="border-t border-line bg-brand-softer">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 text-sm sm:px-6">
          <span className="text-slate-600">¿Necesitas ayuda aquí?</span>
          {tutoriales.map((t) => (
            <button key={t.id} onClick={() => setAbierto(t)} className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
              <CirclePlay className="size-4" aria-hidden /> {t.titulo} <span className="font-normal text-slate-600 tabular-nums">{t.duracionSeg > 0 && formatTiempo(t.duracionSeg)}</span>
            </button>
          ))}
          <Link href="/docente/desarrollo" className="ml-auto font-semibold text-slate-600 hover:underline">Todos los tutoriales</Link>
        </div>
      </div>
      {abierto && createPortal(
        <Modal open onClose={() => setAbierto(null)} title={abierto.titulo} className="max-w-4xl!">
          <VideoTutorial tutorial={abierto} className="rounded-lg" />
        </Modal>,
        document.body, // el encabezado usa backdrop-blur y atraparía el modal
      )}
    </>
  );
}
