import type { Metadata } from "next";
import Link from "next/link";
import { requireDocentePage } from "@/lib/auth-guards";
import { getAnaliticaModulo, getArbolConstructor } from "@/server/queries/docente";
import { getModulos } from "@/server/queries/curso";
import { DocenteHeader } from "@/components/docente/docente-header";
import { Seguimiento } from "@/components/docente/seguimiento";
import { Constructor } from "@/components/docente/constructor";
import { EstadoBadge } from "@/components/ui/badge";
import { cn, etiquetaModulo } from "@/lib/utils";

export const metadata: Metadata = { title: "Panel Docente" };

type Tab = "seguimiento" | "constructor";

export default async function DocentePage({ searchParams }: { searchParams: Promise<{ tab?: string; modulo?: string }> }) {
  await requireDocentePage();
  const params = await searchParams;
  const tab: Tab = params.tab === "constructor" ? "constructor" : "seguimiento";

  if (tab === "constructor") {
    const arbol = await getArbolConstructor();
    return (
      <div className="flex min-h-dvh flex-col">
        <DocenteHeader tab={tab} />
        <Constructor arbol={arbol} moduloInicial={Number(params.modulo) || null} />
      </div>
    );
  }

  const modulos = await getModulos({ incluirBorradores: true });
  const moduloId = modulos.find((m) => m.id === Number(params.modulo))?.id ?? modulos[0]?.id;
  const analitica = moduloId ? await getAnaliticaModulo(moduloId) : null;

  return (
    <div className="flex min-h-dvh flex-col">
      <DocenteHeader tab={tab} />
      <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-6 p-4 sm:p-6">
        <nav className="scrollbar-thin flex gap-2 overflow-x-auto pb-1" aria-label="Filtrar por módulo">
          {modulos.map((m) => {
            const activo = m.id === moduloId;
            return (
              <Link
                key={m.id}
                href={`/docente?tab=seguimiento&modulo=${m.id}`}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors",
                  activo ? "border-brand bg-brand text-white shadow-sm" : "border-line bg-white text-ink hover:border-brand/40",
                )}
              >
                <span className="max-w-[260px] truncate">{etiquetaModulo(m.codigo, m.orden)} • {m.title}</span>
                <EstadoBadge estado={m.estado} className={activo ? "bg-white/20 text-white" : undefined} />
              </Link>
            );
          })}
        </nav>
        {analitica ? (
          <Seguimiento key={analitica.modulo.id} data={analitica} />
        ) : (
          <p className="rounded-xl border border-line bg-white p-10 text-center text-muted">No hay módulos creados. Comienza en el Constructor de Módulos.</p>
        )}
      </main>
    </div>
  );
}
