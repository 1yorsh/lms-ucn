import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, CirclePlay, Settings2 } from "lucide-react";
import { esAdmin, requireDocentePage } from "@/lib/auth-guards";
import { HeaderPortafolio } from "@/components/portafolio/header-portafolio";
import { Miniatura } from "@/components/desarrollo/miniatura";
import { getTutoriales, getTutorialesVistos } from "@/server/queries/tutoriales";
import { ProgressBar } from "@/components/ui/progress-bar";
import { GRUPOS, hrefTutorial } from "@/lib/tutoriales";

export const metadata: Metadata = { title: "Desarrollo docente" };

export default async function DesarrolloDocentePage() {
  const user = await requireDocentePage();
  const [tutoriales, historial] = await Promise.all([getTutoriales(), getTutorialesVistos(user.id)]);
  const vistos = new Set(tutoriales.map((t) => t.slug).filter((s) => historial.has(s)));
  const pendiente = tutoriales.find((t) => !vistos.has(t.slug));
  const siguiente = pendiente ?? tutoriales.at(0);
  const verbo = !pendiente ? "Volver a ver" : vistos.size ? "Continuar" : "Empezar";
  // Los de "Primeros pasos" van como franjas; el que ya está destacado arriba no se repite.
  const inicio = tutoriales.filter((t) => t.grupo === "inicio" && t !== pendiente);
  const secciones = GRUPOS.filter((g) => g.id !== "inicio")
    .map((g) => ({ ...g, tutoriales: tutoriales.filter((t) => t.grupo === g.id) }))
    .filter((g) => g.tutoriales.length);

  return (
    <div className="flex min-h-dvh flex-col">
      <HeaderPortafolio activo="desarrollo" user={user} />
      <main className="flex-1">
        <section className="bg-gradient-to-br from-brand to-[#002f75] text-white">
          <div className="mx-auto grid max-w-[1200px] items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_480px] lg:gap-14">
            <div>
              <h1 className="text-3xl leading-tight font-bold sm:text-4xl">Desarrollo docente</h1>
              <p className="mt-3 max-w-lg text-blue-100">Aprende a crear tu curso en el LMS con videos cortos. Míralos en orden o ve directo al que necesitas.</p>
              {siguiente && (
                <>
                  <div className="mt-6 flex max-w-sm items-center gap-3 text-sm font-semibold">
                    <ProgressBar value={(vistos.size / tutoriales.length) * 100} tone="success" className="bg-white/25!" label="Tutoriales vistos" />
                    <span className="shrink-0">{vistos.size} de {tutoriales.length} vistos</span>
                  </div>
                  <Link href={hrefTutorial(siguiente.slug)} className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-brand hover:bg-blue-50">
                    {verbo}: {siguiente.titulo} <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </>
              )}
            </div>
            {siguiente && (
              <Link href={hrefTutorial(siguiente.slug)} aria-label={`Ver ${siguiente.titulo}`}>
                <Miniatura tutorial={siguiente} grande className="shadow-2xl shadow-black/30" />
              </Link>
            )}
          </div>
        </section>

        <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-9 sm:px-6">
          {esAdmin(user.rol) && (
            <Link href="/admin?tab=tutoriales" className="inline-flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-slate-800">
              <Settings2 className="size-4" aria-hidden /> Administrar tutoriales
            </Link>
          )}
          {inicio.length > 0 && (
            <div className="space-y-2">
              {inicio.map((t) => (
                <Link key={t.id} href={hrefTutorial(t.slug)} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-card border border-line bg-white px-5 py-3.5 text-sm hover:bg-slate-50">
                  {vistos.has(t.slug) ? <CheckCircle2 className="size-5 text-success" aria-hidden /> : <CirclePlay className="size-5 text-brand" aria-hidden />}
                  <span className="font-semibold">{t.titulo}</span>
                  {vistos.has(t.slug) && <span className="text-muted">Ya lo viste</span>}
                  <span className="ml-auto font-semibold text-brand">{vistos.has(t.slug) ? "Volver a ver" : "Ver video"}</span>
                </Link>
              ))}
            </div>
          )}
          {tutoriales.length === 0 && <p className="rounded-card border border-line bg-white p-10 text-center text-muted">Aún no hay tutoriales publicados.</p>}
          {secciones.map((g) => (
            <section key={g.id} aria-labelledby={`g-${g.id}`}>
              <h2 id={`g-${g.id}`} className="text-2xl font-bold">{g.titulo}</h2>
              <p className="mt-1 text-sm text-muted">{g.ayuda}</p>
              <ul className="mt-4 divide-y divide-line overflow-hidden rounded-card border border-line bg-white">
                {g.tutoriales.map((t) => (
                  <li key={t.id}>
                    <Link href={hrefTutorial(t.slug)} className="flex items-center gap-4 p-3 hover:bg-slate-50 sm:gap-6 sm:p-4">
                      <Miniatura tutorial={t} className="w-32 shrink-0 sm:w-52" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] leading-snug font-bold sm:text-lg">{t.titulo}</span>
                        <span className="mt-1 block text-[13px] text-muted sm:text-sm">{t.resumen}</span>
                        {vistos.has(t.slug) && <span className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-green-800"><CheckCircle2 className="size-3.5" aria-hidden /> Visto</span>}
                      </span>
                      <span className="hidden h-10 shrink-0 items-center rounded-lg border border-line px-4 text-sm font-semibold sm:inline-flex">{vistos.has(t.slug) ? "Volver a ver" : "Ver video"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
