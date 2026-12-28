"use client";

import { Download } from "lucide-react";
import { formatoNota } from "@/lib/archivos";
import { cn } from "@/lib/utils";
import type { NotasPlataforma } from "@/server/queries/docente";

const nota = (n: number | null) => (n === null ? "–" : formatoNota(n));

/** Nota de la plataforma por estudiante: mitad quizzes y desafíos, mitad trabajos aplicados. */
export function NotasPlataformaPanel({ data, curso }: { data: NotasPlataforma; curso: string }) {
  const { filas, quizzes, trabajos } = data;

  const exportarCsv = () => {
    const tabla = [
      ["correo", "nombre", "nota_quizzes", "quizzes_hechos", "nota_trabajos", "trabajos_corregidos", "nota_al_dia", "nota_si_cerrara_hoy"],
      ...filas.map((f) => [f.correo, f.nombre, nota(f.quiz), `${f.quizzesHechos} de ${quizzes}`, nota(f.trabajo), `${f.trabajosCorregidos} de ${trabajos}`, nota(f.alDia), nota(f.final)]),
    ];
    // Un nombre que empiece con =, +, - o @ no debe ejecutarse como fórmula en Excel.
    const celda = (c: string) => `"${(/^[=+\-@]/.test(c) ? `'${c}` : c).replace(/"/g, '""')}"`;
    const url = URL.createObjectURL(new Blob(["\ufeff" + tabla.map((f) => f.map(celda).join(";")).join("\n")], { type: "text/csv;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: `notas_plataforma_${curso}.csv` }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-[14px] border border-line bg-white">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-4 sm:p-5">
        <div className="max-w-2xl">
          <h2 className="text-lg font-bold">Nota de la plataforma</h2>
          <p className="mt-1 text-sm text-muted">
            La mitad viene de los {quizzes} quizzes y desafíos finales (mejor intento, con 60 % de exigencia) y la otra mitad de los {trabajos} trabajos aplicados.
            «Al día» promedia lo ya hecho; «Si cerrara hoy» cuenta lo pendiente con nota 1,0.
          </p>
        </div>
        {filas.length > 0 && (
          <button onClick={exportarCsv} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold hover:bg-slate-50">
            <Download className="size-4" aria-hidden /> Exportar CSV
          </button>
        )}
      </header>
      {filas.length === 0 ? (
        <p className="p-10 text-center text-sm text-muted">No hay estudiantes inscritos.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs text-muted">
                <th className="px-5 py-3 font-semibold">Estudiante</th>
                <th className="px-3 py-3 text-right font-semibold">Quizzes y desafíos</th>
                <th className="px-3 py-3 text-right font-semibold">Trabajos aplicados</th>
                <th className="px-3 py-3 text-right font-semibold">Al día</th>
                <th className="px-5 py-3 text-right font-semibold">Si cerrara hoy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {filas.map((f) => (
                <tr key={f.usuarioId}>
                  <td className="px-5 py-3"><span className="block font-semibold">{f.nombre}</span><span className="text-xs text-muted">{f.correo}</span></td>
                  <td className="px-3 py-3 text-right"><span className="font-semibold">{nota(f.quiz)}</span><span className="block text-xs text-muted">{f.quizzesHechos} de {quizzes}</span></td>
                  <td className="px-3 py-3 text-right"><span className="font-semibold">{nota(f.trabajo)}</span><span className="block text-xs text-muted">{f.trabajosCorregidos} de {trabajos} corregidos</span></td>
                  <td className={cn("px-3 py-3 text-right text-base font-bold", f.alDia !== null && f.alDia < 4 && "text-danger")}>{nota(f.alDia)}</td>
                  <td className="px-5 py-3 text-right text-slate-600">{nota(f.final)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
