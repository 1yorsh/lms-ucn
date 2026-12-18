"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Check, CheckCircle2, Eye, ImageIcon, ListVideo, Plus, Save, Target, Trash2, Users, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { guardarIntro } from "@/server/actions/intro";
import { formatTiempo, parseTiempo, portadaAutomatica } from "@/lib/intro";
import { resolverVideo } from "@/lib/video";
import { cn, pct } from "@/lib/utils";
import type { IntroEditorDatos } from "@/server/queries/intro";
import { Field, Input, Toggle } from "./form-fields";
import { HtmlEditor } from "./html-editor";
import { VideoIntro } from "@/components/intro/video-intro";

interface FilaCapitulo {
  key: number;
  tiempo: string;
  titulo: string;
}

const FUENTE_LABEL = {
  youtube: { texto: "YouTube detectado", tono: "bg-red-50 text-red-700" },
  vimeo: { texto: "Vimeo detectado", tono: "bg-sky-50 text-sky-700" },
  archivo: { texto: "Archivo de video (.mp4)", tono: "bg-emerald-50 text-emerald-700" },
  invalido: { texto: "Enlace no reconocido", tono: "bg-danger-soft text-danger" },
} as const;

let siguienteKey = 1;

export function EditorIntro({ datos, curso, hrefVista }: { datos: IntroEditorDatos; curso: { titulo: string }; hrefVista: string }) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const v = datos.valores;

  const [titulo, setTitulo] = useState(v.titulo);
  const [videoUrl, setVideoUrl] = useState(v.videoUrl);
  const [portadaUrl, setPortadaUrl] = useState(v.portadaUrl);
  const [duracion, setDuracion] = useState(v.duracionSeg ? formatTiempo(v.duracionSeg) : "");
  const [mensaje, setMensaje] = useState(v.mensajeHtml);
  const [aprendizajes, setAprendizajes] = useState<{ key: number; texto: string }[]>(() => v.aprendizajes.map((texto) => ({ key: siguienteKey++, texto })));
  const [capitulos, setCapitulos] = useState<FilaCapitulo[]>(() => v.capitulos.map((c) => ({ key: siguienteKey++, tiempo: formatTiempo(c.seg), titulo: c.titulo })));
  const [obligatoria, setObligatoria] = useState(v.obligatoria);
  const [guardado, setGuardado] = useState(() =>
    JSON.stringify({
      cursoId: v.cursoId,
      titulo: v.titulo,
      videoUrl: v.videoUrl,
      portadaUrl: v.portadaUrl,
      duracionSeg: v.duracionSeg ?? null,
      mensajeHtml: v.mensajeHtml,
      aprendizajes: v.aprendizajes,
      capitulos: v.capitulos,
      obligatoria: v.obligatoria,
    }),
  );

  const fuente = videoUrl.trim() ? resolverVideo(videoUrl) : null;
  const capitulosValidos = useMemo(
    () =>
      capitulos
        .map((c) => ({ seg: parseTiempo(c.tiempo), titulo: c.titulo.trim() }))
        .filter((c): c is { seg: number; titulo: string } => c.seg !== null && !!c.titulo)
        .sort((a, b) => a.seg - b.seg),
    [capitulos],
  );
  const duracionSeg = duracion.trim() ? parseTiempo(duracion) : null;

  const payload = {
    cursoId: v.cursoId,
    titulo,
    videoUrl,
    portadaUrl,
    duracionSeg,
    mensajeHtml: mensaje,
    aprendizajes: aprendizajes.map((a) => a.texto.trim()).filter(Boolean),
    capitulos: capitulosValidos,
    obligatoria,
  };
  const firma = JSON.stringify({ ...payload, duracionSeg: duracionSeg ?? null });
  const sucio = firma !== guardado;

  const guardar = () => {
    if (capitulos.some((c) => (c.tiempo.trim() || c.titulo.trim()) && (parseTiempo(c.tiempo) === null || !c.titulo.trim()))) {
      return toast("Revisa los capítulos: cada uno necesita un minuto (ej. 1:30) y un título.", "error");
    }
    if (duracion.trim() && duracionSeg === null) return toast("La duración debe escribirse como 2:45.", "error");
    start(async () => {
      const r = await guardarIntro(payload);
      if (!r.ok) return toast(r.error, "error");
      setGuardado(firma);
      toast("Introducción guardada. Tus estudiantes ya la ven.", "success");
    });
  };

  const moverAprendizaje = (i: number, d: -1 | 1) =>
    setAprendizajes((prev) => {
      const n = [...prev];
      [n[i], n[i + d]] = [n[i + d], n[i]];
      return n;
    });

  const { stats } = datos;

  return (
    <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-6 p-4 sm:p-6">
      {/* KPIs */}
      <section aria-label="Alcance de la introducción" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icono={Users} titulo="Estudiantes inscritos" valor={String(stats.inscritos)} />
        <Kpi icono={Eye} titulo="Abrieron la introducción" valor={`${stats.vistas}`} detalle={`${pct(stats.vistas, stats.inscritos)}% del curso`} barra={pct(stats.vistas, stats.inscritos)} />
        <Kpi icono={CheckCircle2} titulo="Vieron el video completo" valor={`${stats.completas}`} detalle={`${pct(stats.completas, stats.inscritos)}% del curso`} barra={pct(stats.completas, stats.inscritos)} />
        <Kpi icono={Video} titulo="Avance promedio del video" valor={`${stats.avancePromedio}%`} detalle="Se mide en videos .mp4" barra={stats.avancePromedio} />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        {/* ===== Formulario ===== */}
        <div className="space-y-6">
          <Tarjeta titulo="Video de bienvenida" icono={Video} ayuda="El primer contacto del estudiante con el curso. Ideal: 2 a 4 minutos.">
            <Field label="Título de la introducción" hint="Si lo dejas vacío se usa «Bienvenida a» y el nombre del curso.">
              <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder={`Bienvenida a ${curso.titulo}`} maxLength={160} />
            </Field>
            <Field label="Enlace del video" hint="YouTube, Vimeo o un archivo .mp4 del sitio (por ejemplo /videos/intro-gch.mp4).">
              <Input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" inputMode="url" />
            </Field>
            {fuente && (
              <p className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", FUENTE_LABEL[fuente.tipo].tono)}>
                {fuente.tipo !== "invalido" && <Check className="size-3.5" aria-hidden />} {FUENTE_LABEL[fuente.tipo].texto}
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_140px]">
              <Field
                label="Imagen de portada (opcional)"
                hint={portadaAutomatica(videoUrl) && !portadaUrl ? "Si la dejas vacía se usa la miniatura de YouTube." : "Se muestra antes de dar Play. Formato 16:9."}
              >
                <Input value={portadaUrl} onChange={(e) => setPortadaUrl(e.target.value)} placeholder="https://… o /brand/portada.jpg" />
              </Field>
              <Field label="Duración" hint="Ej. 3:20">
                <Input value={duracion} onChange={(e) => setDuracion(e.target.value)} placeholder="3:20" className={cn(duracion && duracionSeg === null && "border-danger")} />
              </Field>
            </div>
          </Tarjeta>

          <Tarjeta titulo="Capítulos del video" icono={ListVideo} ayuda="Los estudiantes saltan directo a cada parte. Opcional, pero muy útil en videos de más de 2 minutos.">
            {capitulos.length === 0 && <p className="text-sm text-muted">Aún no hay capítulos.</p>}
            <ul className="space-y-2">
              {capitulos.map((c, i) => {
                const malo = !!c.tiempo.trim() && parseTiempo(c.tiempo) === null;
                return (
                  <li key={c.key} className="flex items-center gap-2">
                    <div className="w-24 shrink-0">
                      <Input
                        value={c.tiempo}
                        onChange={(e) => setCapitulos((p) => p.map((x) => (x.key === c.key ? { ...x, tiempo: e.target.value } : x)))}
                        placeholder="0:45"
                        aria-label={`Minuto del capítulo ${i + 1}`}
                        className={cn("text-center tabular-nums", malo && "border-danger")}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Input
                        value={c.titulo}
                        onChange={(e) => setCapitulos((p) => p.map((x) => (x.key === c.key ? { ...x, titulo: e.target.value } : x)))}
                        placeholder="Cómo se evalúa el curso"
                        aria-label={`Título del capítulo ${i + 1}`}
                      />
                    </div>
                    <button type="button" onClick={() => setCapitulos((p) => p.filter((x) => x.key !== c.key))} className="rounded-lg p-2 text-muted hover:bg-danger-soft hover:text-danger" aria-label="Quitar capítulo">
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
            <Button
              variant="secondary"
              size="sm"
              type="button"
              disabled={capitulos.length >= 30}
              onClick={() => setCapitulos((p) => [...p, { key: siguienteKey++, tiempo: p.length ? "" : "0:00", titulo: p.length ? "" : "Bienvenida" }])}
            >
              <Plus className="size-4" /> Agregar capítulo
            </Button>
          </Tarjeta>

          <Tarjeta titulo="Lo que aprenderás" icono={Target} ayuda="Los resultados de aprendizaje del curso, en lenguaje del estudiante. Entre 4 y 6 funciona mejor.">
            <ul className="space-y-2">
              {aprendizajes.map((a, i) => (
                <li key={a.key} className="flex items-center gap-2">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Input
                      value={a.texto}
                      onChange={(e) => setAprendizajes((p) => p.map((x) => (x.key === a.key ? { ...x, texto: e.target.value } : x)))}
                      placeholder="Diagnosticar el clima de una organización real"
                      aria-label={`Aprendizaje ${i + 1}`}
                    />
                  </div>
                  <div className="flex shrink-0">
                    <button type="button" disabled={i === 0} onClick={() => moverAprendizaje(i, -1)} className="rounded-lg p-1.5 text-muted hover:bg-slate-100 disabled:opacity-30" aria-label="Subir">
                      <ArrowUp className="size-4" />
                    </button>
                    <button type="button" disabled={i === aprendizajes.length - 1} onClick={() => moverAprendizaje(i, 1)} className="rounded-lg p-1.5 text-muted hover:bg-slate-100 disabled:opacity-30" aria-label="Bajar">
                      <ArrowDown className="size-4" />
                    </button>
                    <button type="button" onClick={() => setAprendizajes((p) => p.filter((x) => x.key !== a.key))} className="rounded-lg p-1.5 text-muted hover:bg-danger-soft hover:text-danger" aria-label="Quitar">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <Button variant="secondary" size="sm" type="button" disabled={aprendizajes.length >= 12} onClick={() => setAprendizajes((p) => [...p, { key: siguienteKey++, texto: "" }])}>
              <Plus className="size-4" /> Agregar aprendizaje
            </Button>
          </Tarjeta>

          <Tarjeta titulo="Mensaje de bienvenida" icono={ImageIcon} ayuda="Una carta breve del equipo docente: cómo se trabaja, qué se espera y cómo pedir ayuda.">
            <HtmlEditor value={mensaje} onChange={setMensaje} rows={10} placeholder="<p>Te damos la bienvenida…</p>" />
          </Tarjeta>

          <Tarjeta titulo="Publicación">
            <Toggle
              checked={obligatoria}
              onChange={setObligatoria}
              label="Mostrar la introducción la primera vez que el estudiante entra al curso"
              hint="Si la apagas, sigue disponible desde el temario («Introducción del curso»)."
            />
          </Tarjeta>
        </div>

        {/* ===== Vista previa ===== */}
        <aside className="space-y-3 xl:sticky xl:top-24 xl:self-start">
          <div className={cn("hidden items-center justify-between gap-3 rounded-xl border bg-white p-2 pl-4 shadow-sm xl:flex", sucio ? "border-brand/40" : "border-line")}>
            <span className="text-sm text-muted">{sucio ? "Tienes cambios sin guardar" : "Todo guardado"}</span>
            <Button onClick={guardar} loading={pending} disabled={!sucio}>
              <Save className="size-4" /> Guardar introducción
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">Vista previa en vivo</p>
            <Link href={hrefVista} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
              <Eye className="size-4" /> Ver como estudiante
            </Link>
          </div>
          <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand to-[#002f75] p-5 text-white shadow-lg">
            <p className="text-[11px] font-semibold tracking-widest text-white/70 uppercase">Introducción al curso</p>
            <h3 className="mt-1 text-xl font-extrabold leading-tight">{titulo.trim() || `Bienvenida a ${curso.titulo}`}</h3>
            <div className="mt-4">
              <VideoIntro
                key={`${videoUrl}|${portadaUrl}`}
                url={videoUrl.trim() || null}
                portada={portadaUrl.trim() || null}
                titulo={titulo.trim() || `Bienvenida a ${curso.titulo}`}
                duracionSeg={duracionSeg}
                capitulos={capitulosValidos}
                sinVideo={<p>Pega el enlace del video para verlo aquí.</p>}
              />
            </div>
          </div>
          {payload.aprendizajes.length > 0 && (
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="text-sm font-bold">Lo que aprenderás</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {payload.aprendizajes.map((a, i) => (
                  <li key={i} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> {a}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Barra de guardado (pantallas medianas; en escritorio va sobre la vista previa) */}
      <div className="sticky bottom-4 z-30 flex justify-end xl:hidden">
        <div className={cn("flex items-center gap-3 rounded-xl border bg-white/95 p-2 pl-4 shadow-lg backdrop-blur transition", sucio ? "border-brand/40" : "border-line")}>
          <span className="text-sm text-muted">{sucio ? "Tienes cambios sin guardar" : "Todo guardado"}</span>
          <Button onClick={guardar} loading={pending} disabled={!sucio}>
            <Save className="size-4" /> Guardar introducción
          </Button>
        </div>
      </div>
    </main>
  );
}

function Tarjeta({ titulo, icono: Icono, ayuda, children }: { titulo: string; icono?: React.ComponentType<{ className?: string }>; ayuda?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-card border border-line bg-white p-5 sm:p-6">
      <header>
        <h2 className="flex items-center gap-2 text-base font-bold">
          {Icono && <Icono className="size-4 text-brand" />} {titulo}
        </h2>
        {ayuda && <p className="mt-0.5 text-sm text-muted">{ayuda}</p>}
      </header>
      {children}
    </section>
  );
}

function Kpi({ icono: Icono, titulo, valor, detalle, barra }: { icono: React.ComponentType<{ className?: string }>; titulo: string; valor: string; detalle?: string; barra?: number }) {
  return (
    <div className="rounded-card border border-line bg-white p-4">
      <p className="flex items-center gap-2 text-xs font-semibold text-muted">
        <Icono className="size-4 text-brand" /> {titulo}
      </p>
      <p className="mt-2 text-2xl font-bold tabular-nums">{valor}</p>
      {detalle && <p className="text-xs text-muted">{detalle}</p>}
      {barra !== undefined && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, barra)}%` }} />
        </div>
      )}
    </div>
  );
}
