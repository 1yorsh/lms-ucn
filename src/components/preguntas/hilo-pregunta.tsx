"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, CornerDownRight, GraduationCap, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { borrarPregunta, borrarRespuesta, responder } from "@/server/actions/preguntas";
import type { PreguntaVista, RespuestaVista } from "@/server/types";
import { cn, formatFechaHora } from "@/lib/utils";

/** "hace 5 min", "hace 3 h", "hace 2 días" o la fecha si es más antigua. */
export function haceCuanto(iso: string) {
  const seg = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seg < 60) return "recién";
  if (seg < 3600) return `hace ${Math.floor(seg / 60)} min`;
  if (seg < 86400) return `hace ${Math.floor(seg / 3600)} h`;
  if (seg < 7 * 86400) return `hace ${Math.floor(seg / 86400)} día${seg < 2 * 86400 ? "" : "s"}`;
  return formatFechaHora(iso);
}

/** Campo de texto con botón: se usa para preguntar y para responder. */
export function CajaTexto({
  placeholder,
  boton,
  onEnviar,
  autoFocus,
  onCancelar,
}: {
  placeholder: string;
  boton: string;
  onEnviar: (texto: string) => Promise<boolean>;
  autoFocus?: boolean;
  onCancelar?: () => void;
}) {
  const [texto, setTexto] = useState("");
  const [pending, start] = useTransition();
  const enviar = () =>
    start(async () => {
      if (await onEnviar(texto)) setTexto("");
    });
  return (
    <div className="space-y-2">
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && texto.trim().length >= 3) enviar();
        }}
        placeholder={placeholder}
        rows={3}
        maxLength={3000}
        autoFocus={autoFocus}
        className="w-full resize-y rounded-lg border border-line bg-white px-3 py-2 text-sm leading-relaxed outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
      />
      <div className="flex items-center justify-end gap-2">
        {onCancelar && (
          <Button variant="ghost" size="sm" onClick={onCancelar} disabled={pending}>
            Cancelar
          </Button>
        )}
        <Button size="sm" onClick={enviar} loading={pending} disabled={texto.trim().length < 3}>
          {boton}
        </Button>
      </div>
    </div>
  );
}

/** Botón de borrar con confirmación en el mismo lugar (sin ventanas emergentes). */
function Borrar({ onBorrar, etiqueta }: { onBorrar: () => Promise<void>; etiqueta: string }) {
  const [confirmar, setConfirmar] = useState(false);
  const [pending, start] = useTransition();
  if (!confirmar) {
    return (
      <button type="button" onClick={() => setConfirmar(true)} className="inline-flex items-center gap-1 text-xs text-muted hover:text-danger" title={etiqueta}>
        <Trash2 className="size-3.5" /> Borrar
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 text-xs">
      ¿Borrar?
      <button type="button" disabled={pending} onClick={() => start(onBorrar)} className="font-semibold text-danger hover:underline">
        Sí
      </button>
      <button type="button" disabled={pending} onClick={() => setConfirmar(false)} className="text-muted hover:underline">
        No
      </button>
    </span>
  );
}

function Respuesta({ r, moderador, onCambio }: { r: RespuestaVista; moderador: boolean; onCambio: (p: PreguntaVista) => void }) {
  const toast = useToast();
  return (
    <li className={cn("flex gap-3 rounded-lg p-3", r.esDocente ? "border border-brand/20 bg-brand-softer" : "bg-slate-50")}>
      <Avatar nombre={r.autor.nombre} src={r.autor.avatarUrl} className="size-8 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="font-semibold text-ink">{r.autor.nombre}</span>
          {r.esDocente && (
            <Badge tone="brand">
              <GraduationCap className="size-3" /> Docente
            </Badge>
          )}
          <span title={formatFechaHora(r.createdAt)}>{haceCuanto(r.createdAt)}</span>
          {(r.esMia || moderador) && (
            <span className="ml-auto">
              <Borrar
                etiqueta="Borrar respuesta"
                onBorrar={async () => {
                  const res = await borrarRespuesta(r.id);
                  if (!res.ok) return toast(res.error, "error");
                  onCambio(res.data);
                }}
              />
            </span>
          )}
        </p>
        <p className="mt-1 text-sm leading-relaxed break-words whitespace-pre-wrap text-ink">{r.texto}</p>
      </div>
    </li>
  );
}

/** Una pregunta con sus respuestas y el campo para responder. */
export function HiloPregunta({
  pregunta,
  moderador,
  onCambio,
  onBorrada,
  encabezado,
}: {
  pregunta: PreguntaVista;
  moderador: boolean;
  onCambio: (p: PreguntaVista) => void;
  onBorrada: (id: number) => void;
  /** Línea extra sobre la pregunta (en el Panel Docente: módulo y píldora). */
  encabezado?: React.ReactNode;
}) {
  const toast = useToast();
  const [respondiendo, setRespondiendo] = useState(false);
  const p = pregunta;
  const puedeBorrar = moderador || (p.esMia && p.respuestas.length === 0);

  return (
    <li className="rounded-xl border border-line bg-white p-4">
      {encabezado}
      <div className="flex gap-3">
        <Avatar nombre={p.autor.nombre} src={p.autor.avatarUrl} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="font-semibold text-ink">{p.autor.nombre}</span>
            <span title={formatFechaHora(p.createdAt)}>{haceCuanto(p.createdAt)}</span>
            {p.respondida ? (
              <Badge tone="success">
                <CheckCircle2 className="size-3" /> Respondida
              </Badge>
            ) : (
              <Badge tone="warning">Esperando al docente</Badge>
            )}
            {puedeBorrar && (
              <span className="ml-auto">
                <Borrar
                  etiqueta="Borrar pregunta"
                  onBorrar={async () => {
                    const res = await borrarPregunta(p.id);
                    if (!res.ok) return toast(res.error, "error");
                    onBorrada(p.id);
                  }}
                />
              </span>
            )}
          </p>
          <p className="mt-1 text-[15px] leading-relaxed break-words whitespace-pre-wrap text-ink">{p.texto}</p>

          {p.respuestas.length > 0 && (
            <ul className="mt-3 space-y-2">
              {p.respuestas.map((r) => (
                <Respuesta key={r.id} r={r} moderador={moderador} onCambio={onCambio} />
              ))}
            </ul>
          )}

          <div className="mt-3">
            {respondiendo ? (
              <CajaTexto
                autoFocus
                placeholder={moderador ? "Escribe tu respuesta para todo el curso…" : "Aporta a la conversación…"}
                boton="Responder"
                onCancelar={() => setRespondiendo(false)}
                onEnviar={async (texto) => {
                  const res = await responder(p.id, texto);
                  if (!res.ok) {
                    toast(res.error, "error");
                    return false;
                  }
                  onCambio(res.data);
                  setRespondiendo(false);
                  return true;
                }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setRespondiendo(true)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
              >
                <CornerDownRight className="size-4" /> Responder
              </button>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
