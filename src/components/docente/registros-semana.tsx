import { NotebookPen } from "lucide-react";
import { REGISTROS, type TipoRegistro } from "@/lib/semanas";
import type { RegistrosSemana } from "@/server/queries/semanas";

/** Lo que los estudiantes escribieron en «Tu semana», agrupado por semana (la más nueva, abierta). */
export function RegistrosSemanaPanel({ semanas }: { semanas: RegistrosSemana[] }) {
  if (!semanas.length) return null;
  return (
    <section className="mx-auto w-full max-w-4xl px-4 pt-4 sm:px-6 sm:pt-6">
      <h2 className="flex items-center gap-2 text-lg font-bold"><NotebookPen className="size-5 text-brand" aria-hidden /> Dudas para la clase y autoanálisis</h2>
      <p className="mt-1 mb-4 text-sm text-muted">Lo que tus estudiantes anotaron en «Tu semana». Sólo lo ve el equipo docente.</p>
      <div className="space-y-3">
        {semanas.map((s, i) => (
          <details key={s.id} open={i === 0} className="rounded-xl border border-line bg-white">
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold">
              Semana {s.numero}: {s.tema}
              <span className="ml-2 font-normal text-muted">
                {[s.dudas.length && `${s.dudas.length} con dudas`, s.autoanalisis.length && `${s.autoanalisis.length} autoanálisis`].filter(Boolean).join(", ")}
              </span>
            </summary>
            <div className="space-y-6 border-t border-line p-4">
              <Lista tipo="Duda" titulo="Dudas" filas={s.dudas} />
              <Lista tipo="Autoanalisis" titulo="Autoanálisis del bootcamp" filas={s.autoanalisis} />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

function Lista({ tipo, titulo, filas }: { tipo: TipoRegistro; titulo: string; filas: RegistrosSemana["dudas"] }) {
  if (!filas.length) return null;
  const campos = REGISTROS[tipo];
  return (
    <div>
      <h3 className="text-sm font-bold">{titulo}</h3>
      <ul className="mt-2 divide-y divide-line">
        {filas.map((f) => (
          <li key={f.id} className="py-3">
            <p className="text-xs font-semibold text-muted">{f.nombre}</p>
            {campos.filter((c) => f.datos[c.id]).map((c) => (
              <p key={c.id} className="mt-1 text-[15px] leading-relaxed break-words whitespace-pre-line">
                {campos.length > 1 && <strong className="block text-sm">{c.label}</strong>}
                {f.datos[c.id]}
              </p>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}
