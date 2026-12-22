"use client";

import Link from "next/link";
import { useTransition } from "react";
import { ChevronDown, ChevronUp, Eye, EyeOff, Pencil } from "lucide-react";
import { Miniatura } from "@/components/desarrollo/miniatura";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { GRUPOS, TABS_TUTORIAL, type Tutorial } from "@/lib/tutoriales";
import { cn } from "@/lib/utils";
import { mostrarTutorial, moverTutorial } from "@/server/actions/tutoriales";
import type { ActionResult } from "@/server/types";

const FLECHA = "flex size-7 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-25";

export function ListaTutoriales({ tutoriales }: { tutoriales: Tutorial[] }) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const correr = (fn: () => Promise<ActionResult>, ok: string) =>
    start(async () => {
      const r = await fn();
      toast(r.ok ? ok : r.error, r.ok ? "success" : "error");
    });

  return GRUPOS.map((g) => {
    const lista = tutoriales.filter((t) => t.grupo === g.id);
    return (
      <section key={g.id} aria-labelledby={`adm-${g.id}`}>
        <h3 id={`adm-${g.id}`} className="text-lg font-bold">{g.titulo}</h3>
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-card border border-line bg-white">
          {lista.map((t, i) => (
            <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3 sm:flex-nowrap">
              <div className="flex flex-col">
                <button type="button" className={FLECHA} disabled={pending || i === 0} aria-label={`Subir ${t.titulo}`} onClick={() => correr(() => moverTutorial(t.id, -1), "Orden actualizado.")}>
                  <ChevronUp className="size-4" />
                </button>
                <button type="button" className={FLECHA} disabled={pending || i === lista.length - 1} aria-label={`Bajar ${t.titulo}`} onClick={() => correr(() => moverTutorial(t.id, 1), "Orden actualizado.")}>
                  <ChevronDown className="size-4" />
                </button>
              </div>
              <Miniatura tutorial={t} className={cn("w-28 shrink-0 sm:w-36", !t.visible && "opacity-50 grayscale")} />
              <div className="min-w-0 flex-1 basis-32">
                <p className="flex flex-wrap items-center gap-2 leading-snug font-semibold">
                  {t.titulo} {!t.visible && <Badge tone="warning">Escondido</Badge>}
                </p>
                <p className="mt-0.5 text-xs text-muted">Se practica en: {TABS_TUTORIAL[t.tab].nombre}</p>
              </div>
              <div className="flex w-full gap-2 sm:w-auto">
                <Button variant="secondary" className="flex-1 sm:w-32" disabled={pending} aria-label={`${t.visible ? "Esconder" : "Mostrar"} ${t.titulo}`} onClick={() => correr(() => mostrarTutorial(t.id, !t.visible), t.visible ? "Tutorial escondido. Los docentes ya no lo ven." : "Los docentes ya ven este tutorial.")}>
                  {t.visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {t.visible ? "Esconder" : "Mostrar"}
                </Button>
                <Link href={`/admin/tutoriales/${t.id}`} aria-label={`Editar ${t.titulo}`} className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold hover:bg-slate-50">
                  <Pencil className="size-4" /> Editar
                </Link>
              </div>
            </li>
          ))}
          {lista.length === 0 && <li className="p-6 text-center text-sm text-muted">Este grupo está vacío. No se muestra a los docentes.</li>}
        </ul>
      </section>
    );
  });
}
