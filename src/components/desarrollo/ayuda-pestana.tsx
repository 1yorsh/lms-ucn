"use client";

import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";
import { CirclePlay } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { TUTORIALES, type Tutorial } from "@/lib/tutoriales";
import type { TabDocente } from "@/components/docente/docente-header";

/** Franja bajo el encabezado del panel con los tutoriales de la pestaña abierta. */
export function AyudaPestana({ tab }: { tab: TabDocente }) {
  const [abierto, setAbierto] = useState<Tutorial | null>(null);
  const lista = TUTORIALES.filter((t) => t.tab === tab && t.grupo !== "inicio");
  if (!lista.length) return null;
  return (
    <>
      <div className="border-t border-line bg-brand-softer">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 text-sm sm:px-6">
          <span className="text-slate-600">¿Necesitas ayuda aquí?</span>
          {lista.map((t) => (
            <button key={t.numero} onClick={() => setAbierto(t)} className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
              <CirclePlay className="size-4" aria-hidden /> {t.titulo} <span className="font-normal text-slate-600 tabular-nums">{t.duracion}</span>
            </button>
          ))}
          <Link href="/docente/desarrollo" className="ml-auto font-semibold text-slate-600 hover:underline">Todos los tutoriales</Link>
        </div>
      </div>
      {abierto && createPortal(
        <Modal open onClose={() => setAbierto(null)} title={abierto.titulo} className="max-w-4xl!">
          <video src={abierto.video} poster={abierto.portada} controls playsInline className="aspect-video w-full rounded-lg bg-slate-900" />
        </Modal>,
        document.body, // el encabezado usa backdrop-blur y atraparía el modal
      )}
    </>
  );
}
