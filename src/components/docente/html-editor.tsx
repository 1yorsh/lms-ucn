"use client";

import { useRef, useState } from "react";
import { Bold, Heading2, Italic, Link2, List, ListOrdered, Quote, Table } from "lucide-react";
import { cn } from "@/lib/utils";

const TABLA = `<table>\n<thead><tr><th>Columna 1</th><th>Columna 2</th></tr></thead>\n<tbody><tr><td>…</td><td>…</td></tr></tbody>\n</table>`;

/** Editor HTML ligero con barra de formato y vista previa. El servidor sanitiza al guardar. */
export function HtmlEditor({ value, onChange, placeholder, rows = 10 }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  const envolver = (antes: string, despues = "", porDefecto = "texto") => {
    const ta = ref.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e } = ta;
    const sel = value.slice(s, e) || porDefecto;
    const nuevo = value.slice(0, s) + antes + sel + despues + value.slice(e);
    onChange(nuevo);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(s + antes.length, s + antes.length + sel.length);
    });
  };

  const acciones = [
    { icon: Bold, title: "Negrita", fn: () => envolver("<strong>", "</strong>") },
    { icon: Italic, title: "Cursiva", fn: () => envolver("<em>", "</em>") },
    { icon: Heading2, title: "Subtítulo", fn: () => envolver("<h2>", "</h2>", "Subtítulo") },
    { icon: List, title: "Lista", fn: () => envolver("<ul>\n  <li>", "</li>\n</ul>", "Elemento") },
    { icon: ListOrdered, title: "Lista numerada", fn: () => envolver("<ol>\n  <li>", "</li>\n</ol>", "Paso") },
    { icon: Quote, title: "Destacado", fn: () => envolver("<blockquote>", "</blockquote>", "Idea clave") },
    { icon: Link2, title: "Enlace", fn: () => envolver('<a href="https://">', "</a>", "enlace") },
    { icon: Table, title: "Tabla", fn: () => envolver("", "", TABLA) },
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-line focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
      <div className="flex items-center gap-0.5 border-b border-line bg-slate-50 px-1.5 py-1">
        {acciones.map((a) => (
          <button key={a.title} type="button" title={a.title} onClick={a.fn} disabled={preview} className="rounded p-1.5 text-slate-600 hover:bg-white hover:text-ink disabled:opacity-40">
            <a.icon className="size-4" />
          </button>
        ))}
        <div className="ml-auto flex rounded-md bg-slate-200/70 p-0.5 text-xs font-semibold">
          {["Editar", "Vista previa"].map((l, i) => (
            <button key={l} type="button" onClick={() => setPreview(i === 1)} className={cn("rounded px-2.5 py-1", preview === (i === 1) ? "bg-white text-ink shadow-sm" : "text-slate-500")}>
              {l}
            </button>
          ))}
        </div>
      </div>
      {preview ? (
        <div className="prose-lms max-h-[420px] min-h-[160px] overflow-y-auto p-4 text-[15px]" dangerouslySetInnerHTML={{ __html: value || "<p><em>Sin contenido</em></p>" }} />
      ) : (
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          placeholder={placeholder}
          className="block w-full resize-y px-3 py-2 font-mono text-[13px] leading-relaxed outline-none"
        />
      )}
    </div>
  );
}
