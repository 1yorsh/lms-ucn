"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { calcularEstado, itemInicial, mensajeBloqueo, siguienteItem, type ProgresoLite } from "@/lib/progress-engine";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { ItemCurso, ModuloCurso, ModuloResumen } from "@/server/types";
import { CourseHeader, type UsuarioHeader } from "./course-header";
import { Sidebar } from "./sidebar";
import { ContentViewer } from "./content-viewer";
import { PreguntasPildora } from "./preguntas-pildora";

interface Props {
  modulo: ModuloCurso;
  modulos: ModuloResumen[];
  progresosIniciales: ProgresoLite[];
  recientesIniciales: string[];
  itemSolicitado: number | null;
  usuario: UsuarioHeader;
  /** Enlace a la introducción del curso (null si el curso no tiene). */
  intro: { href: string; conVideo: boolean } | null;
  /** Enlace a «Tu semana» (null si el curso no tiene calendario visible). */
  hrefSemana: string | null;
}

export function CourseShell({ modulo, modulos, progresosIniciales, recientesIniciales, itemSolicitado, usuario, intro, hrefSemana }: Props) {
  const toast = useToast();
  const [progresos, setProgresos] = useState(progresosIniciales);
  const [recientes, setRecientes] = useState(recientesIniciales);
  const [sidebarAbierto, setSidebarAbierto] = useState(true);
  const mainRef = useRef<HTMLDivElement>(null);

  const estado = useMemo(() => calcularEstado(modulo, progresos), [modulo, progresos]);
  const itemsPorId = useMemo(
    () => new Map<number, ItemCurso>(modulo.lecciones.flatMap((l) => l.items).map((i) => [i.id, i])),
    [modulo],
  );

  const [activoId, setActivoId] = useState<number | null>(() => {
    if (itemSolicitado && itemsPorId.has(itemSolicitado) && !estado.bloqueos.get(itemSolicitado)) return itemSolicitado;
    return itemInicial(estado)?.id ?? null;
  });
  const activo = activoId ? itemsPorId.get(activoId) ?? null : null;

  // En pantallas pequeñas el temario parte cerrado (drawer).
  useEffect(() => {
    if (window.matchMedia("(max-width: 1023px)").matches) setSidebarAbierto(false);
  }, []);

  // Sincroniza la URL sin recargar (permite compartir / volver a la píldora).
  useEffect(() => {
    if (!activoId) return;
    const url = new URL(window.location.href);
    url.searchParams.set("modulo", String(modulo.id));
    url.searchParams.set("item", String(activoId));
    window.history.replaceState(null, "", url);
  }, [activoId, modulo.id]);

  const abrirItem = useCallback(
    (id: number) => {
      const bloqueo = estado.bloqueos.get(id);
      if (bloqueo) return toast(mensajeBloqueo(bloqueo), "lock");
      setActivoId(id);
      mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      if (window.matchMedia("(max-width: 1023px)").matches) setSidebarAbierto(false);
    },
    [estado, toast],
  );

  const irAlSiguiente = useCallback(() => {
    if (!activo) return;
    const sig = siguienteItem(estado, activo.id);
    if (!sig) return toast("¡Llegaste al final del módulo! 🎉", "success");
    if (estado.bloqueos.get(sig.id) && !activo.pideEntrega && !estado.completados.has(activo.id)) {
      return toast("Completa esta píldora antes de avanzar: es obligatoria para desbloquear la siguiente.", "lock");
    }
    abrirItem(sig.id);
  }, [activo, estado, abrirItem, toast]);

  const registrarProgreso = useCallback((p: ProgresoLite) => {
    setProgresos((prev) => {
      const nuevo = !prev.some((x) => x.itemId === p.itemId && x.completado);
      if (nuevo && p.fechaCompletado) setRecientes((r) => [...r, p.fechaCompletado!]);
      return [...prev.filter((x) => x.itemId !== p.itemId), p];
    });
  }, []);

  return (
    <div className="flex h-dvh flex-col">
      <CourseHeader
        modulo={modulo}
        completados={estado.totalCompletados}
        total={estado.totalItems}
        usuario={usuario}
        onToggleSidebar={() => setSidebarAbierto((v) => !v)}
      />
      <div className="relative flex min-h-0 flex-1">
        {/* Overlay móvil */}
        <div
          className={cn("fixed inset-0 top-16 z-30 bg-slate-900/30 transition-opacity lg:hidden", sidebarAbierto ? "opacity-100" : "pointer-events-none opacity-0")}
          onClick={() => setSidebarAbierto(false)}
        />
        <aside
          className={cn(
            "z-40 shrink-0 border-r border-line bg-white transition-all duration-300 ease-out",
            "fixed inset-y-0 top-16 left-0 w-[340px] max-w-[88vw] lg:static lg:max-w-none",
            sidebarAbierto ? "translate-x-0 lg:w-[360px]" : "-translate-x-full lg:w-0 lg:translate-x-0 lg:overflow-hidden lg:border-r-0",
          )}
          aria-label="Contenido del módulo"
        >
          <Sidebar
            modulo={modulo}
            modulos={modulos}
            estado={estado}
            activoId={activoId}
            recientes={recientes}
            intro={intro}
            hrefSemana={hrefSemana}
            onSelect={abrirItem}
            onClose={() => setSidebarAbierto(false)}
          />
        </aside>
        <main ref={mainRef} className="scrollbar-thin min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {activo ? (
            <>
              <ContentViewer
                key={activo.id}
                item={activo}
                usuarioId={usuario.id ?? ""}
                progreso={progresos.find((p) => p.itemId === activo.id) ?? null}
                haySiguiente={!!siguienteItem(estado, activo.id)}
                onSiguiente={irAlSiguiente}
                onProgreso={registrarProgreso}
              />
              <PreguntasPildora key={`preguntas-${activo.id}`} itemId={activo.id} />
            </>
          ) : (
            <p className="p-10 text-center text-muted">Este módulo aún no tiene píldoras.</p>
          )}
        </main>
      </div>
    </div>
  );
}
