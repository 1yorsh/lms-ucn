import { Download, FileText } from "lucide-react";
import { formatoBytes, type Adjunto } from "@/lib/archivos";
import { conBase } from "@/lib/ruta-base";

/** Archivos que el docente adjuntó a la píldora (PDF, presentaciones, plantillas…). */
export function ListaAdjuntos({ adjuntos }: { adjuntos: Adjunto[] }) {
  if (!adjuntos.length) return null;
  return (
    <section className="mt-8 rounded-xl border border-line bg-slate-50/60 p-4 sm:p-5">
      <h3 className="mb-3 text-sm font-bold text-ink">Material para descargar</h3>
      <ul className="space-y-2">
        {adjuntos.map((a) => (
          <li key={a.url}>
            <a
              href={conBase(a.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg border border-line bg-white px-3 py-2.5 text-sm hover:border-brand/40 hover:bg-brand-softer"
            >
              <FileText className="size-5 shrink-0 text-brand" />
              <span className="min-w-0 flex-1 truncate font-semibold">{a.nombre}</span>
              <span className="shrink-0 text-xs text-muted">{formatoBytes(a.bytes)}</span>
              <Download className="size-4 shrink-0 text-muted" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
