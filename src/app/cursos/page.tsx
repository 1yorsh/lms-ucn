import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import { requireUser } from "@/lib/auth-guards";
import { getAvanceCursos } from "@/server/queries/curso";
import { getPortafolio } from "@/server/queries/portafolio";
import { LogoIngenieria, UCN } from "@/components/ui/marca-ucn";
import { HeaderPortafolio } from "@/components/portafolio/header-portafolio";
import { CatalogoCursos } from "@/components/portafolio/catalogo-cursos";

export const metadata: Metadata = { title: "Mis cursos" };

export default async function CursosPage() {
  const user = await requireUser();
  const esAdmin = user.rol === "ADMIN";
  const cursos = await getPortafolio(user);
  const avance = await getAvanceCursos(user.id, cursos.filter((c) => c.puedeEntrar).map((c) => c.id));
  const nombre = user.name ?? user.email ?? "Usuario";
  const propios = cursos.filter((c) => c.relacion !== "oferta");
  const rolTexto = esAdmin ? "Administrador" : user.rol === "DOCENTE" ? "Docente" : "Estudiante";
  const resumen = esAdmin
    ? `Administras ${cursos.length} curso${cursos.length === 1 ? "" : "s"}. Crea cursos, asigna docentes e inscribe estudiantes desde el panel de administración.`
    : propios.length
      ? `Tienes ${propios.length} curso${propios.length === 1 ? "" : "s"} asignado${propios.length === 1 ? "" : "s"}.`
      : "Aún no tienes cursos asignados.";

  return (
    <div className="flex min-h-dvh flex-col">
      <HeaderPortafolio activo="cursos" user={user} />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-brand to-[#002f75] text-white">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-6 px-4 py-10 sm:px-6">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <GraduationCap className="size-3.5" aria-hidden /> Portafolio de cursos · {rolTexto}
              </p>
              <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">Hola, {nombre.split(" ")[0]}</h1>
              <p className="mt-2 text-blue-100">{resumen}</p>
            </div>
            <LogoIngenieria variante="blanco" className="h-14 opacity-90" />
          </div>
        </section>

        <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
          <CatalogoCursos cursos={cursos} avance={avance} />
        </div>
      </main>

      <footer className="border-t border-line bg-white">
        <p className="mx-auto max-w-[1400px] px-4 py-5 text-xs text-muted sm:px-6">© {new Date().getFullYear()} {UCN.nombre} · {UCN.unidad}</p>
      </footer>
    </div>
  );
}
