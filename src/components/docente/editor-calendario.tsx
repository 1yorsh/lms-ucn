"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { Eye, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { eliminarUltimaSemana, guardarSemana, publicarSemanas } from "@/server/actions/semanas";
import { EVENTO_LABEL, hrefSemana, rangoFechas, sumarDias, TIPOS_EVENTO, type EventoSemana, type TipoEvento } from "@/lib/semanas";
import { cn, etiquetaModulo } from "@/lib/utils";
import type { CalendarioEditorDatos, SemanaVista } from "@/server/queries/semanas";
import { Field, Input, Select, Textarea, Toggle } from "./form-fields";

type Seleccion = number | "nueva";

export function EditorCalendario({ datos, curso, semanaInicial }: { datos: CalendarioEditorDatos; curso: { id: number; slug: string }; semanaInicial: number | null }) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const { semanas, modulos } = datos;
  const [visible, setVisible] = useState(datos.visible);
  const [sel, setSel] = useState<Seleccion>(() => semanas.find((s) => s.numero === semanaInicial)?.id ?? semanas[0]?.id ?? "nueva");
  const [sucio, setSucio] = useState(false);
  const [destino, setDestino] = useState<Seleccion | null>(null);

  const ultima = semanas.at(-1);
  const actual = semanas.find((s) => s.id === sel);
  const numero = actual?.numero ?? (ultima?.numero ?? 0) + 1;

  useEffect(() => {
    if (!sucio) return;
    const fn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", fn);
    return () => window.removeEventListener("beforeunload", fn);
  }, [sucio]);

  const abrir = (s: Seleccion) => {
    if (s === sel) return;
    if (sucio) return setDestino(s);
    setSel(s);
  };

  const cambiarVisible = (v: boolean) => {
    setVisible(v);
    start(async () => {
      const r = await publicarSemanas({ cursoId: curso.id, visible: v });
      if (!r.ok) { setVisible(!v); return toast(r.error, "error"); }
      toast(v ? "Tus estudiantes ya ven «Tu semana»." : "«Tu semana» quedó oculta para tus estudiantes.", "success");
    });
  };

  return (
    <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-5 p-4 sm:p-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-line bg-white p-5">
        <div className="w-full max-w-md">
          <Toggle checked={visible} onChange={cambiarVisible} label="Mostrar «Tu semana» a los estudiantes" hint={visible ? "La ven en la introducción y en el temario del curso." : "Sólo la ve el equipo docente."} />
        </div>
        {semanas.length > 0 && (
          <Link href={hrefSemana(curso.slug, actual?.numero)} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold hover:bg-slate-50">
            <Eye className="size-4" aria-hidden /> Ver como estudiante
          </Link>
        )}
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <nav aria-label="Semanas" className="rounded-card border border-line bg-white p-2">
          <ol className="scrollbar-thin max-h-60 overflow-y-auto lg:max-h-[calc(100dvh-20rem)]">
            {semanas.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => abrir(s.id)}
                  aria-current={s.id === sel ? "true" : undefined}
                  className={cn("w-full rounded-lg px-3 py-2 text-left", s.id === sel ? "bg-brand-soft" : "hover:bg-slate-50")}
                >
                  <span className="block text-xs text-muted">Semana {s.numero}, {rangoFechas(s.inicio, sumarDias(s.inicio, 5))}</span>
                  <span className="block truncate text-sm font-semibold">{s.tema}</span>
                </button>
              </li>
            ))}
          </ol>
          <Button variant="secondary" className="mt-2 w-full" onClick={() => abrir("nueva")}><Plus className="size-4" /> Agregar semana</Button>
        </nav>

        <FormSemana
          key={actual?.id ?? "nueva"}
          cursoId={curso.id}
          numero={numero}
          semana={actual ?? null}
          inicioSugerido={ultima ? sumarDias(ultima.inicio, 7) : ""}
          cicloSugerido={ultima?.ciclo ?? ""}
          modulos={modulos}
          onSucio={setSucio}
          onGuardada={(id) => { setSucio(false); setSel(id); }}
          onEliminada={() => { setSucio(false); setSel(semanas.at(-2)?.id ?? "nueva"); }}
          eliminable={!!actual && actual.id === ultima?.id}
          ocupado={pending}
        />
      </div>

      <Modal
        open={destino !== null}
        onClose={() => setDestino(null)}
        title="Tienes cambios sin guardar"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDestino(null)}>Seguir editando</Button>
            <Button variant="danger" onClick={() => { setSucio(false); setSel(destino!); setDestino(null); }}>Descartar cambios</Button>
          </>
        }
      >
        Si cambias de semana ahora, se pierde lo que editaste en la semana {numero}.
      </Modal>
    </main>
  );
}

function FormSemana({ cursoId, numero, semana, inicioSugerido, cicloSugerido, modulos, onSucio, onGuardada, onEliminada, eliminable, ocupado }: {
  cursoId: number;
  numero: number;
  semana: SemanaVista | null;
  inicioSugerido: string;
  cicloSugerido: string;
  modulos: CalendarioEditorDatos["modulos"];
  onSucio: (v: boolean) => void;
  onGuardada: (id: number) => void;
  onEliminada: () => void;
  eliminable: boolean;
  ocupado: boolean;
}) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const [inicio, setInicio] = useState(semana?.inicio ?? inicioSugerido);
  const [ciclo, setCiclo] = useState(semana?.ciclo ?? (semana ? "" : cicloSugerido));
  const [tema, setTema] = useState(semana?.tema ?? "");
  const [tareas, setTareas] = useState((semana?.tareas ?? []).join("\n"));
  const [leccionIds, setLeccionIds] = useState<number[]>(semana?.leccionIds ?? []);
  const [eventos, setEventos] = useState<(EventoSemana & { key: string })[]>(() => (semana?.eventos ?? []).map((e, i) => ({ ...e, key: `g${i}` })));
  const [confirmar, setConfirmar] = useState(false);

  const editar = <T,>(set: (v: T) => void) => (v: T) => { set(v); onSucio(true); };
  const cambiarEvento = (key: string, cambio: Partial<EventoSemana>) => editar(setEventos)(eventos.map((e) => (e.key === key ? { ...e, ...cambio } : e)));

  const existentes = new Set(modulos.flatMap((m) => m.lecciones.map((l) => l.id)));

  const guardar = () =>
    start(async () => {
      const r = await guardarSemana({
        cursoId,
        semanaId: semana?.id ?? null,
        inicio,
        ciclo,
        tema,
        tareas: tareas.split("\n").map((t) => t.trim()).filter(Boolean),
        // Las lecciones borradas del curso se limpian al guardar.
        leccionIds: leccionIds.filter((id) => existentes.has(id)),
        eventos: eventos.map(({ tipo, fecha, titulo, detalle }) => ({ tipo, fecha, titulo, detalle })),
      });
      if (!r.ok) return toast(r.error, "error");
      toast(`Semana ${numero} guardada.`, "success");
      onGuardada(r.data);
    });

  const eliminar = () =>
    start(async () => {
      const r = await eliminarUltimaSemana({ cursoId, semanaId: semana!.id });
      if (!r.ok) return toast(r.error, "error");
      toast(`Semana ${numero} eliminada.`, "success");
      onEliminada();
    });

  return (
    <form onSubmit={(e) => { e.preventDefault(); guardar(); }} className="space-y-6 rounded-card border border-line bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold">{semana ? `Semana ${numero}` : `Nueva semana ${numero}`}</h2>

      <div className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
        <Field label="Lunes de la semana"><Input type="date" required value={inicio} onChange={(e) => editar(setInicio)(e.target.value)} /></Field>
        <Field label="Ciclo (opcional)"><Input value={ciclo} maxLength={120} onChange={(e) => editar(setCiclo)(e.target.value)} placeholder="Ciclo 1: Rol del gestor" /></Field>
      </div>
      <Field label="Tema"><Input required value={tema} maxLength={200} onChange={(e) => editar(setTema)(e.target.value)} /></Field>

      <fieldset>
        <legend className="text-sm font-bold">Lecciones de la semana</legend>
        <div className="mt-2 grid gap-x-6 gap-y-4 md:grid-cols-2">
          {modulos.map((m) => (
            <div key={m.id}>
              <p className="text-xs font-semibold text-muted">{etiquetaModulo(m.codigo)} · {m.title}</p>
              {m.lecciones.map((l) => (
                <label key={l.id} className="mt-1.5 flex cursor-pointer items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 shrink-0 accent-brand"
                    checked={leccionIds.includes(l.id)}
                    onChange={(e) => editar(setLeccionIds)(e.target.checked ? [...leccionIds, l.id] : leccionIds.filter((x) => x !== l.id))}
                  />
                  {l.title}
                </label>
              ))}
            </div>
          ))}
          {modulos.length === 0 && <p className="text-sm text-muted">Este curso aún no tiene lecciones.</p>}
        </div>
      </fieldset>

      <Field label="Otras tareas por su cuenta" hint="Una por línea: lecturas, preparación, autoanálisis.">
        <Textarea rows={5} value={tareas} onChange={(e) => editar(setTareas)(e.target.value)} />
      </Field>

      <fieldset>
        <legend className="text-sm font-bold">Fechas</legend>
        <p className="text-xs text-muted">Clases, ayudantías, simulaciones, bootcamps, entregas y feriados.</p>
        <ul className="mt-3 space-y-3">
          {eventos.map((e) => (
            <li key={e.key} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[140px_160px_minmax(0,1fr)_auto]">
              <Select aria-label="Tipo" value={e.tipo} onChange={(ev) => cambiarEvento(e.key, { tipo: ev.target.value as TipoEvento })}>
                {TIPOS_EVENTO.map((t) => <option key={t} value={t}>{EVENTO_LABEL[t]}</option>)}
              </Select>
              <Input aria-label="Fecha" type="date" required value={e.fecha} onChange={(ev) => cambiarEvento(e.key, { fecha: ev.target.value })} />
              <Input aria-label="Título" required maxLength={200} value={e.titulo} placeholder="Título" onChange={(ev) => cambiarEvento(e.key, { titulo: ev.target.value })} />
              <Button type="button" variant="ghost" className="px-3" aria-label={`Quitar ${e.titulo || "fecha"}`} onClick={() => editar(setEventos)(eventos.filter((x) => x.key !== e.key))}><Trash2 className="size-4" /></Button>
              <Input aria-label="Detalle" className="sm:col-span-4" maxLength={500} value={e.detalle} placeholder="Detalle (opcional)" onChange={(ev) => cambiarEvento(e.key, { detalle: ev.target.value })} />
            </li>
          ))}
        </ul>
        <Button
          type="button" variant="secondary" size="sm" className="mt-3"
          onClick={() => editar(setEventos)([...eventos, { key: crypto.randomUUID(), tipo: "clase", fecha: inicio ? sumarDias(inicio, 1) : "", titulo: "", detalle: "" }])}
        >
          <Plus className="size-4" /> Agregar fecha
        </Button>
      </fieldset>

      <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-5">
        <Button type="submit" loading={pending} disabled={ocupado}>{!pending && <Save className="size-4" />} Guardar semana</Button>
        {eliminable && <Button type="button" variant="dangerSoft" disabled={pending || ocupado} onClick={() => setConfirmar(true)}><Trash2 className="size-4" /> Eliminar semana</Button>}
      </div>

      <Modal
        open={confirmar}
        onClose={() => setConfirmar(false)}
        title={`¿Eliminar la semana ${numero}?`}
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setConfirmar(false)}>Cancelar</Button>
            <Button type="button" variant="danger" onClick={() => { setConfirmar(false); eliminar(); }}>Eliminar</Button>
          </>
        }
      >
        Se borra del calendario. Las lecciones y el avance de los estudiantes no se tocan.
      </Modal>
    </form>
  );
}
