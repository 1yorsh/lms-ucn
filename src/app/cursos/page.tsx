import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth-guards";
import { getAvanceCursos } from "@/server/queries/curso";
import { getPortafolio } from "@/server/queries/portafolio";
import { Logo } from "@/components/ui/logo";
import { LogoIngenieria, UCN } from "@/components/ui/marca-ucn";
import { MenuUsuario } from "@/components/curso/course-header";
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
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
          <Link href="/cursos" className="flex shrink-0 items-center gap-3" title={UCN.nombre}>
            <Logo />
            <span className="hidden leading-tight sm:block">
              <span className="block text-sm font-bold">LMS UCN</span>
              <span className="block text-xs text-muted">Ingeniería Civil Industrial</span>
            </span>
          </Link>
          <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Principal">
            <span className="rounded-lg px-3 py-2 text-sm font-semibold text-brand" aria-current="page">Explorar cursos</span>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {esAdmin && (
              <Link href="/admin" className="hidden h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-slate-800 sm:inline-flex">
                <ShieldCheck className="size-4" /> Administración
              </Link>
            )}
            <MenuUsuario usuario={{ nombre, correo: user.email ?? "", imagen: user.image ?? null, panelDocente: null, esAdmin }} />
          </div>
        </div>
      </header>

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
