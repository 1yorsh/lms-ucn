"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { REGISTROS, type TipoRegistro } from "@/lib/semanas";
import { guardarRegistro } from "@/server/actions/semanas";
import { cn } from "@/lib/utils";

/** Formulario breve de «Tu semana»: dudas para la clase o autoanálisis de un bootcamp. */
export function Registro({ semanaId, tipo, inicial, soloLectura, oscuro }: {
  semanaId: number;
  tipo: TipoRegistro;
  inicial: Record<string, string>;
  /** Vista previa del docente: se ve, pero no se escribe. */
  soloLectura: boolean;
  oscuro?: boolean;
}) {
  const toast = useToast();
  const [pending, start] = useTransition();
  const [datos, setDatos] = useState(inicial);
  const [guardado, setGuardado] = useState(inicial);
  const campos = REGISTROS[tipo];
  const cambio = campos.some((c) => datos[c.id] !== guardado[c.id]);
  const escrito = campos.some((c) => guardado[c.id]);

  const guardar = () =>
    start(async () => {
      const r = await guardarRegistro({ semanaId, tipo, datos });
      if (!r.ok) return toast(r.error, "error");
      setGuardado(datos);
      toast(campos.some((c) => datos[c.id].trim()) ? "Guardado. Tu equipo docente ya puede leerlo." : "Borrado.", "success");
    });

  return (
    <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); guardar(); }}>
      {campos.map((c) => (
        <label key={c.id} className="block">
          <span className="block text-sm font-semibold">{c.label}</span>
          {c.ayuda && <span className={cn("block text-xs", oscuro ? "text-white/75" : "text-muted")}>{c.ayuda}</span>}
          <textarea
            value={datos[c.id]}
            onChange={(e) => setDatos({ ...datos, [c.id]: e.target.value })}
            readOnly={soloLectura}
            rows={3}
            maxLength={2000}
            className="mt-1.5 w-full resize-y rounded-lg border border-line bg-white px-3 py-2 text-[15px] leading-relaxed text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/20"
          />
        </label>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        {soloLectura ? (
          <p className={cn("text-xs", oscuro ? "text-white/75" : "text-muted")}>Vista previa: aquí escriben tus estudiantes.</p>
        ) : (
          <>
            <Button type="submit" loading={pending} disabled={!cambio}>{escrito ? "Guardar cambios" : "Guardar"}</Button>
            {escrito && !cambio && <span className={cn("inline-flex items-center gap-1 text-sm", oscuro ? "text-emerald-300" : "text-success")}><Check className="size-4" aria-hidden /> Guardado</span>}
          </>
        )}
      </div>
    </form>
  );
}
