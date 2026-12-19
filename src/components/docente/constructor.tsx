"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AlertTriangle, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Eye, Plus, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EstadoBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { eliminar, guardarItem, guardarLeccion, guardarModulo, mover } from "@/server/actions/constructor";
import type { ActionResult, ItemConstructor, LeccionConstructor, ModuloConstructor } from "@/server/types";
import type { Pregunta } from "@/lib/quiz";
import { resolverVideo } from "@/lib/video";
import { resolverActividad } from "@/lib/actividad";
import { cn, type Tipo } from "@/lib/utils";
import { Field, Input, Select, Textarea, Toggle } from "./form-fields";
import { HtmlEditor } from "./html-editor";
import { QuizBuilder } from "./quiz-builder";
import { EditorAdjuntos, EditorEntrega } from "./archivos-pildora";
import { BotonSubir } from "@/components/ui/subir-archivo";
import { ACCEPT_VIDEO, MAX_VIDEO, type Adjunto, type Criterio } from "@/lib/archivos";

type Entidad = "modulo" | "leccion" | "item";
type Borrado = { entidad: Entidad; id: number; titulo: string; detalle: string[] };

const NUEVO = -1;

export function Constructor({ cursoId, arbol, moduloInicial }: { cursoId: number; arbol: ModuloConstructor[]; moduloInicial: number | null }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();

  const [modId, setModId] = useState<number | null>(moduloInicial ?? arbol[0]?.id ?? null);
  const [lecId, setLecId] = useState<number | null>(null);
  const [itemId, setItemId] = useState<number | null>(null);
  const [borrado, setBorrado] = useState<Borrado | null>(null);

  const modulo = arbol.find((m) => m.id === modId) ?? null;
  const leccion = modulo?.lecciones.find((l) => l.id === lecId) ?? null;
  const item = leccion?.items.find((i) => i.id === itemId) ?? null;

  // Ids recién creados que aún no llegan en `arbol` (router.refresh en curso): no se deben resetear.
  const esperando = useRef<{ modulo?: number; leccion?: number; item?: number }>({});
  const pendiente = (k: "modulo" | "leccion" | "item", id: number | null, encontrado: boolean) => {
    if (encontrado && esperando.current[k] === id) delete esperando.current[k];
    return !encontrado && id !== null && esperando.current[k] === id;
  };

  // Selección en cascada: al cambiar el padre se elige el primer hijo disponible.
  useEffect(() => {
    if (modId === NUEVO || pendiente("modulo", modId, !!modulo)) return;
    if (!modulo && arbol[0]) setModId(arbol[0].id);
  }, [arbol, modId, modulo]);
  useEffect(() => {
    if (lecId === NUEVO || pendiente("leccion", lecId, !!leccion)) return;
    if (!modulo) return setLecId(null);
    if (!leccion) setLecId(modulo.lecciones[0]?.id ?? null);
  }, [modulo, leccion, lecId]);
  useEffect(() => {
    if (itemId === NUEVO || pendiente("item", itemId, !!item)) return;
    if (!leccion) return setItemId(null);
    if (!item) setItemId(leccion.items[0]?.id ?? null);
  }, [leccion, item, itemId]);

  /** Ejecuta una acción del servidor, refresca datos y muestra el resultado. */
  const correr = <T,>(fn: () => Promise<ActionResult<T>>, ok: string, after?: (d: T) => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return toast(r.error, "error");
      toast(ok, "success");
      after?.(r.data);
      router.refresh();
    });

  const pedirBorrado = (entidad: Entidad) => {
    if (entidad === "modulo" && modulo) {
      const items = modulo.lecciones.reduce((a, l) => a + l.items.length, 0);
      setBorrado({ entidad, id: modulo.id, titulo: `el módulo "${modulo.title}"`, detalle: [`${modulo.lecciones.length} lecciones`, `${items} píldoras`, `${modulo.progresos} registros de progreso de estudiantes`] });
    } else if (entidad === "leccion" && leccion) {
      setBorrado({ entidad, id: leccion.id, titulo: `la lección "${leccion.title}"`, detalle: [`${leccion.items.length} píldoras`, `${leccion.progresos} registros de progreso de estudiantes`] });
    } else if (entidad === "item" && item) {
      setBorrado({ entidad, id: item.id, titulo: `la píldora "${item.title}"`, detalle: [`${item.progresos} registros de progreso de estudiantes`, ...(item.entregas ? [`${item.entregas} entregas de estudiantes con sus archivos`] : []), ...(item.adjuntos.length ? [`${item.adjuntos.length} archivos adjuntos`] : []), ...(item.preguntas.length ? [`${item.preguntas.length} preguntas del quiz`] : [])] });
    }
  };

  const confirmarBorrado = () => {
    if (!borrado) return;
    const { entidad, id } = borrado;
    correr(() => eliminar(entidad, id), "Eliminado correctamente.", () => {
      setBorrado(null);
      if (entidad === "modulo") setModId(null);
      if (entidad === "leccion") setLecId(null);
      if (entidad === "item") setItemId(null);
    });
  };

  return (
    <main className="mx-auto grid w-full max-w-[1500px] flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-[300px_320px_minmax(0,1fr)]">
      {/* ===================== 1. MÓDULOS ===================== */}
      <Columna titulo="1. Módulos" accion={<Button size="sm" variant="secondary" onClick={() => setModId(NUEVO)}><Plus className="size-4" /> Nuevo</Button>}>
        <ul className="space-y-2">
          {arbol.map((m, i) => (
            <FilaLista
              key={m.id}
              activo={m.id === modId}
              onClick={() => { setModId(m.id); setLecId(null); setItemId(null); }}
              onSubir={i > 0 ? () => correr(() => mover("modulo", m.id, -1), "Orden actualizado.") : undefined}
              onBajar={i < arbol.length - 1 ? () => correr(() => mover("modulo", m.id, 1), "Orden actualizado.") : undefined}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[13px] font-semibold">{m.orden}. {m.title}</span>
                <EstadoBadge estado={m.estado} />
              </div>
              <span className="text-[11px] text-muted">{m.codigo} · {m.lecciones.length} lecciones</span>
            </FilaLista>
          ))}
          {arbol.length === 0 && <Vacio texto="Crea tu primer módulo con + Nuevo." />}
        </ul>
        {modId !== null && (
          <FormModulo key={modId} modulo={modId === NUEVO ? null : modulo} pending={pending}
            onGuardar={(v) => correr(() => guardarModulo({ ...v, cursoId }), modId === NUEVO ? "Módulo creado." : "Módulo actualizado.", (d) => { esperando.current.modulo = d.id; setModId(d.id); })}
            onEliminar={() => pedirBorrado("modulo")}
            onCancelar={() => setModId(arbol[0]?.id ?? null)}
          />
        )}
      </Columna>

      {/* ===================== 2. LECCIONES ===================== */}
      <Columna
        titulo="2. Lecciones"
        accion={<Button size="sm" variant="secondary" disabled={!modulo} onClick={() => { setLecId(NUEVO); setItemId(null); }}><Plus className="size-4" /> Nueva</Button>}
      >
        {!modulo ? (
          <Vacio texto="Selecciona o guarda un módulo para gestionar sus lecciones." />
        ) : (
          <>
            <ul className="space-y-2">
              {modulo.lecciones.map((l, i) => (
                <FilaLista
                  key={l.id}
                  activo={l.id === lecId}
                  onClick={() => { setLecId(l.id); setItemId(null); }}
                  onSubir={i > 0 ? () => correr(() => mover("leccion", l.id, -1), "Orden actualizado.") : undefined}
                  onBajar={i < modulo.lecciones.length - 1 ? () => correr(() => mover("leccion", l.id, 1), "Orden actualizado.") : undefined}
                >
                  <span className="block truncate text-[11px] font-semibold text-brand">{l.subgrupo}</span>
                  <span className="block truncate text-[13px] font-semibold">{l.orden}. {l.title}</span>
                </FilaLista>
              ))}
              {modulo.lecciones.length === 0 && <Vacio texto="Este módulo aún no tiene lecciones." />}
            </ul>
            {lecId !== null && (
              <FormLeccion key={lecId} leccion={lecId === NUEVO ? null : leccion} moduloId={modulo.id} pending={pending}
                onGuardar={(v) => correr(() => guardarLeccion(v), lecId === NUEVO ? "Lección creada." : "Lección actualizada.", (d) => { esperando.current.leccion = d.id; setLecId(d.id); setItemId(null); })}
                onEliminar={() => pedirBorrado("leccion")}
                onCancelar={() => setLecId(modulo.lecciones[0]?.id ?? null)}
              />
            )}
          </>
        )}
      </Columna>

      {/* ===================== 3. PÍLDORAS ===================== */}
      <Columna
        titulo={leccion ? `3. Píldoras (${leccion.title})` : "3. Píldoras"}
        accion={<Button size="sm" variant="successSoft" disabled={!leccion} onClick={() => setItemId(NUEVO)}><Plus className="size-4" /> Nueva Píldora</Button>}
      >
        {!leccion ? (
          <Vacio texto="Selecciona o guarda una lección para construir sus píldoras." />
        ) : (
          <>
            <div className="scrollbar-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {leccion.items.map((it) => (
                <button
                  key={it.id}
                  onClick={() => setItemId(it.id)}
                  title={it.title}
                  className={cn(
                    "max-w-[220px] shrink-0 truncate rounded-lg border px-3 py-2 text-xs font-semibold transition-colors",
                    it.id === itemId ? "border-brand bg-brand-soft text-brand" : "border-line bg-white text-slate-600 hover:bg-slate-50",
                  )}
                >
                  {it.orden}. {it.title}
                </button>
              ))}
              {itemId === NUEVO && <span className="shrink-0 rounded-lg border border-dashed border-success bg-success-soft px-3 py-2 text-xs font-semibold text-green-800">Nueva píldora</span>}
            </div>
            {itemId !== null ? (
              <FormItem
                key={itemId}
                cursoId={cursoId}
                item={itemId === NUEVO ? null : item}
                leccion={leccion}
                pending={pending}
                onGuardar={(v) => correr(() => guardarItem(v), itemId === NUEVO ? "Píldora creada." : "Píldora actualizada.", (d) => { esperando.current.item = d.id; setItemId(d.id); })}
                onEliminar={() => pedirBorrado("item")}
                onMover={(d) => item && correr(() => mover("item", item.id, d), "Orden actualizado.")}
              />
            ) : (
              <Vacio texto="Esta lección aún no tiene píldoras. Crea una con + Nueva Píldora." />
            )}
          </>
        )}
      </Columna>

      <Modal
        open={!!borrado}
        onClose={() => setBorrado(null)}
        title={<span className="flex items-center gap-2 text-danger"><AlertTriangle className="size-5" /> Confirmar eliminación</span>}
        footer={
          <>
            <Button variant="secondary" onClick={() => setBorrado(null)}>Cancelar</Button>
            <Button variant="danger" loading={pending} onClick={confirmarBorrado}><Trash2 className="size-4" /> Eliminar definitivamente</Button>
          </>
        }
      >
        {borrado && (
          <div className="space-y-3">
            <p>Vas a eliminar <strong className="text-ink">{borrado.titulo}</strong>.</p>
            <div className="rounded-lg border border-danger/20 bg-danger-soft/60 p-3">
              <p className="mb-1 font-semibold text-red-900">También se eliminarán en cascada:</p>
              <ul className="list-disc space-y-0.5 pl-5 text-red-900">
                {borrado.detalle.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </div>
            <p className="text-xs text-muted">Esta acción no se puede deshacer.</p>
          </div>
        )}
      </Modal>
    </main>
  );
}

// ------------------------------------------------------------------
function Columna({ titulo, accion, children }: { titulo: string; accion: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-[14px] [&>*]:shrink-0 border border-line bg-white p-4 lg:max-h-[calc(100dvh-110px)] lg:overflow-y-auto scrollbar-thin">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-base leading-snug font-bold">{titulo}</h2>
        <div className="shrink-0">{accion}</div>
      </div>
      {children}
    </section>
  );
}

function FilaLista({ activo, onClick, onSubir, onBajar, children }: { activo: boolean; onClick: () => void; onSubir?: () => void; onBajar?: () => void; children: React.ReactNode }) {
  return (
    <li className="flex items-stretch gap-1">
      <button onClick={onClick} className={cn("min-w-0 flex-1 rounded-xl border px-3 py-2.5 text-left transition-colors", activo ? "border-brand bg-brand-softer" : "border-line hover:bg-slate-50")}>
        {children}
      </button>
      <div className="flex flex-col justify-center">
        <button onClick={onSubir} disabled={!onSubir} className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-ink disabled:opacity-25" aria-label="Subir"><ChevronUp className="size-4" /></button>
        <button onClick={onBajar} disabled={!onBajar} className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-ink disabled:opacity-25" aria-label="Bajar"><ChevronDown className="size-4" /></button>
      </div>
    </li>
  );
}

function Vacio({ texto }: { texto: string }) {
  return <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">{texto}</p>;
}

function Acciones({ nuevo, entidad, pending, onEliminar, extra }: { nuevo: boolean; entidad: string; pending: boolean; onEliminar: () => void; extra?: React.ReactNode }) {
  return (
    <div className="space-y-2 pt-1">
      <Button type="submit" className="w-full" loading={pending}>
        <Save className="size-4" /> {nuevo ? `Guardar ${entidad}` : `Actualizar ${entidad}`}
      </Button>
      {extra}
      {!nuevo && (
        <Button type="button" variant="dangerSoft" className="w-full" onClick={onEliminar} disabled={pending}>
          <Trash2 className="size-4" /> Eliminar {entidad}
        </Button>
      )}
    </div>
  );
}

// ------------------------------------------------------------------
function FormModulo({ modulo, pending, onGuardar, onEliminar, onCancelar }: {
  modulo: ModuloConstructor | null;
  pending: boolean;
  onGuardar: (v: Omit<Parameters<typeof guardarModulo>[0], "cursoId">) => void;
  onEliminar: () => void;
  onCancelar: () => void;
}) {
  const [title, setTitle] = useState(modulo?.title ?? "");
  const [descripcion, setDescripcion] = useState(modulo?.descripcion ?? "");
  const [estado, setEstado] = useState<"Borrador" | "Publicado">(modulo?.estado ?? "Borrador");
  const [bloqueo, setBloqueo] = useState(modulo?.bloqueoSecuencial ?? true);
  const [req, setReq] = useState(modulo?.leccionesReqDesafio ?? 3);

  return (
    <form
      className="mt-auto space-y-3 border-t border-line pt-4"
      onSubmit={(e) => { e.preventDefault(); onGuardar({ id: modulo?.id, title, descripcion, estado, bloqueoSecuencial: bloqueo, leccionesReqDesafio: req }); }}
    >
      {!modulo && <p className="text-xs font-bold tracking-wide text-success uppercase">Nuevo módulo</p>}
      <Field label="Título"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej. Análisis Organizacional y Situación Actual" required /></Field>
      <Field label="Descripción (opcional)"><Textarea rows={2} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} /></Field>
      <Field label="Estado">
        <Select value={estado} onChange={(e) => setEstado(e.target.value as "Borrador" | "Publicado")}>
          <option value="Borrador">Borrador</option>
          <option value="Publicado">Publicado</option>
        </Select>
      </Field>
      <Toggle checked={bloqueo} onChange={setBloqueo} label="Bloqueo secuencial" hint="Exige completar la píldora anterior para avanzar" />
      <Field label="Lecciones requeridas para el desafío final" hint="0 desactiva la compuerta de la última lección">
        <Input type="number" min={0} max={50} value={req} onChange={(e) => setReq(Number(e.target.value))} />
      </Field>
      <Acciones nuevo={!modulo} entidad="Módulo" pending={pending} onEliminar={onEliminar}
        extra={!modulo ? <Button type="button" variant="ghost" className="w-full" onClick={onCancelar}>Cancelar</Button> : (
          <Link href={`/curso?modulo=${modulo.id}`} className="flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold text-brand hover:bg-brand-softer">
            <Eye className="size-4" /> Vista previa como alumno
          </Link>
        )}
      />
    </form>
  );
}

function FormLeccion({ leccion, moduloId, pending, onGuardar, onEliminar, onCancelar }: {
  leccion: LeccionConstructor | null;
  moduloId: number;
  pending: boolean;
  onGuardar: (v: Parameters<typeof guardarLeccion>[0]) => void;
  onEliminar: () => void;
  onCancelar: () => void;
}) {
  const [subgrupo, setSubgrupo] = useState(leccion?.subgrupo ?? "");
  const [title, setTitle] = useState(leccion?.title ?? "");
  const [objetivo, setObjetivo] = useState(leccion?.objetivo ?? "");
  return (
    <form className="mt-auto space-y-3 border-t border-line pt-4" onSubmit={(e) => { e.preventDefault(); onGuardar({ id: leccion?.id, moduloId, subgrupo, title, objetivo }); }}>
      {!leccion && <p className="text-xs font-bold tracking-wide text-success uppercase">Nueva lección</p>}
      <Field label="Unidad / Subgrupo"><Input value={subgrupo} onChange={(e) => setSubgrupo(e.target.value)} placeholder="Parte A: Fundamentos del Diagnóstico" required /></Field>
      <Field label="Título"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Lección 1: …" required /></Field>
      <Field label="Objetivo de la lección (opcional)"><Textarea rows={2} value={objetivo} onChange={(e) => setObjetivo(e.target.value)} /></Field>
      <Acciones nuevo={!leccion} entidad="Lección" pending={pending} onEliminar={onEliminar}
        extra={!leccion ? <Button type="button" variant="ghost" className="w-full" onClick={onCancelar}>Cancelar</Button> : undefined} />
    </form>
  );
}

function FormItem({ cursoId, item, leccion, pending, onGuardar, onEliminar, onMover }: {
  cursoId: number;
  item: ItemConstructor | null;
  leccion: LeccionConstructor;
  pending: boolean;
  onGuardar: (v: Parameters<typeof guardarItem>[0]) => void;
  onEliminar: () => void;
  onMover: (d: -1 | 1) => void;
}) {
  const [title, setTitle] = useState(item?.title ?? "");
  const [tipo, setTipo] = useState<Tipo>(item?.tipoContenido ?? "Video");
  const [duracion, setDuracion] = useState(item?.duracionMin ?? 4);
  const [url, setUrl] = useState(item?.urlVideo ?? "");
  const [html, setHtml] = useState(item?.contenidoHtml ?? "");
  const [preguntas, setPreguntas] = useState<Pregunta[]>(item?.preguntas ?? []);
  const [adjuntos, setAdjuntos] = useState<Adjunto[]>(item?.adjuntos ?? []);
  const [pideEntrega, setPideEntrega] = useState(item?.pideEntrega ?? false);
  const [rubrica, setRubrica] = useState<Criterio[]>(item?.rubrica ?? []);
  const [fechaLimite, setFechaLimite] = useState(item?.fechaLimite ?? null);
  const toast = useToast();
  const fuente = useMemo(() => resolverVideo(url), [url]);
  const idx = item ? leccion.items.findIndex((i) => i.id === item.id) : -1;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onGuardar({
          id: item?.id, leccionId: leccion.id, title, tipoContenido: tipo, duracionMin: duracion, urlVideo: url, contenidoHtml: html,
          preguntas: tipo === "ActividadHTML" ? preguntas : undefined,
          adjuntos, pideEntrega: tipo === "Lectura" && pideEntrega, rubrica, fechaLimite,
        });
      }}
    >
      <div className="flex items-center justify-between">
        <p className={cn("text-xs font-bold tracking-wide uppercase", item ? "text-muted" : "text-success")}>
          {item ? `Editando píldora ${leccion.orden}.${item.orden}` : "Nueva píldora"}
        </p>
        {item && (
          <div className="flex items-center gap-1 text-xs text-muted">
            Orden
            <button type="button" onClick={() => onMover(-1)} disabled={idx <= 0 || pending} className="rounded border border-line p-1 hover:bg-slate-50 disabled:opacity-30" aria-label="Mover antes"><ChevronLeft className="size-3.5" /></button>
            <button type="button" onClick={() => onMover(1)} disabled={idx >= leccion.items.length - 1 || pending} className="rounded border border-line p-1 hover:bg-slate-50 disabled:opacity-30" aria-label="Mover después"><ChevronRight className="size-3.5" /></button>
          </div>
        )}
      </div>
      <Field label="Título"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título (ej. 5.1 Cápsula: Introducción…)" required /></Field>
      <div className="grid grid-cols-[1fr_140px] gap-3">
        <Field label="Tipo de contenido">
          <Select value={tipo} onChange={(e) => setTipo(e.target.value as Tipo)}>
            <option value="Video">Video</option>
            <option value="Lectura">Lectura</option>
            <option value="ActividadHTML">ActividadHTML (quiz o simulador)</option>
          </Select>
        </Field>
        <Field label="Duración (min)"><Input type="number" min={0} max={600} value={duracion} onChange={(e) => setDuracion(Number(e.target.value))} /></Field>
      </div>

      {tipo === "Video" && (
        <>
          <Field label="URL del video" hint={url ? (fuente.tipo === "invalido" ? "⚠ URL no válida" : `Detectado: ${{ youtube: "YouTube", vimeo: "Vimeo", archivo: "archivo de video directo" }[fuente.tipo]}`) : "Sube un video desde tu computador o pega un enlace de YouTube / Vimeo"}>
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=… o /videos/capi/video.mp4" type="text" required />
          </Field>
          <div className="-mt-2 flex flex-wrap items-center gap-2">
            <BotonSubir
              destino={{ tipo: "contenido", cursoId, video: true }}
              accept={ACCEPT_VIDEO}
              max={MAX_VIDEO}
              size="sm"
              onSubido={(a) => { setUrl(a.url); toast("Video subido. Recuerda guardar la píldora.", "success"); }}
              onError={(m) => toast(m, "error")}
            >
              Subir video (.mp4)
            </BotonSubir>
            <span className="text-[11px] text-muted">Hasta 500 MB. Se guarda en el almacenamiento del LMS.</span>
          </div>
          <Field label="Descripción bajo el video (opcional)">
            <HtmlEditor value={html} onChange={setHtml} rows={5} placeholder="Resumen o guion de la cápsula…" />
          </Field>
        </>
      )}
      {tipo === "Lectura" && (
        <>
          <Field label="Contenido de la lectura">
            <HtmlEditor value={html} onChange={setHtml} rows={14} placeholder="Escribe el contenido o HTML de la lectura…" />
          </Field>
          <EditorEntrega
            activa={pideEntrega} onActiva={setPideEntrega}
            rubrica={rubrica} onRubrica={setRubrica}
            fechaLimite={fechaLimite} onFechaLimite={setFechaLimite}
            entregas={item?.entregas ?? 0}
          />
        </>
      )}

      <EditorAdjuntos cursoId={cursoId} value={adjuntos} onChange={setAdjuntos} />
      {tipo === "ActividadHTML" && (
        <>
          <Field label="Actividad interactiva (opcional)" hint={url ? (resolverActividad(url) ? "Se mostrará el simulador dentro de la píldora" : "⚠ Usa /actividades/… o un enlace https://…") : "Ej.: /actividades/simulador-vester.html. Déjalo vacío si es solo quiz."}>
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/actividades/simulador-vester.html" />
          </Field>
          <Field label="Instrucciones de la actividad (opcional)">
            <HtmlEditor value={html} onChange={setHtml} rows={4} placeholder="Lee cada caso y elige la alternativa correcta…" />
          </Field>
          <QuizBuilder value={preguntas} onChange={setPreguntas} />
        </>
      )}

      <Acciones nuevo={!item} entidad="Píldora" pending={pending} onEliminar={onEliminar} />
    </form>
  );
}
