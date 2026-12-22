import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, PencilRuler } from "lucide-react";
import { requireDocentePage } from "@/lib/auth-guards";
import { hrefPanelDocente } from "@/lib/catalogo";
import { cursosGestionados } from "@/server/services/permisos";
import { HeaderPortafolio } from "@/components/portafolio/header-portafolio";
import { getTutoriales, getTutorialesVistos } from "@/server/queries/tutoriales";
import { VideoTutorial } from "@/components/desarrollo/video-tutorial";
import { Miniatura } from "@/components/desarrollo/miniatura";
import { accionTutorial, hrefTutorial } from "@/lib/tutoriales";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tutoriales = await getTutoriales();
  return { title: tutoriales.find((x) => x.slug === slug)?.titulo ?? "Desarrollo docente" };
}

export default async function TutorialPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireDocentePage();
  const { slug } = await params;
  const tutoriales = await getTutoriales();
  const t = tutoriales.find((x) => x.slug === slug);
  if (!t) notFound();
  const siguiente = tutoriales[tutoriales.indexOf(t) + 1];
  const [cursos, vistos] = await Promise.all([cursosGestionados(user), getTutorialesVistos(user.id)]);
  const practicar = cursos.length === 1 ? `${hrefPanelDocente(cursos[0].slug)}&tab=${t.tab}` : `/docente?tab=${t.tab}`;

  return (
    <div className="flex min-h-dvh flex-col">
      <HeaderPortafolio activo="desarrollo" user={user} />
      <main className="mx-auto grid w-full max-w-[1400px] flex-1 content-start gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <Link href="/docente/desarrollo" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"><ArrowLeft className="size-4" /> Todos los tutoriales</Link>
          <VideoTutorial key={t.slug} tutorial={t} className="mt-4 rounded-xl" />
          <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">{t.titulo}</h1>
              <p className="mt-1 text-muted">{t.resumen}</p>
            </div>
            <Link href={practicar} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-hover"><PencilRuler className="size-4" /> {accionTutorial(t)}</Link>
          </div>
          {t.nota && <p className="mt-5 rounded-xl bg-warning-soft px-4 py-3 text-sm text-amber-900">{t.nota}</p>}
          {t.pasos.length > 0 && (
            <section className="mt-6 rounded-card border border-line bg-white p-5 sm:p-6">
              <h2 className="text-base font-bold">Los pasos, por escrito</h2>
              <ol className="mt-3 list-decimal gap-x-12 space-y-2.5 pl-5 text-[15px] marker:font-semibold marker:text-brand xl:columns-2">
                {t.pasos.map((p) => <li key={p} className="break-inside-avoid pl-1">{p}</li>)}
              </ol>
            </section>
          )}
        </div>
        <aside>
          <h2 className="text-base font-bold">Tutoriales</h2>
          <ul className="mt-3 space-y-1.5">
            {tutoriales.map((x) => {
              const activo = x.id === t.id;
              return (
                <li key={x.id}>
                  <Link href={hrefTutorial(x.slug)} aria-current={activo ? "page" : undefined} className={cn("flex items-center gap-3 rounded-xl border p-2", activo ? "border-brand bg-brand-softer" : "border-transparent hover:bg-white")}>
                    <Miniatura tutorial={x} className="w-32 shrink-0 rounded-lg!" />
                    <span className="min-w-0 text-sm">
                      <span className="block leading-snug font-semibold">{x.titulo}</span>
                      {activo ? <span className="mt-1 block text-xs font-semibold text-brand">Viendo ahora</span>
                        : vistos.has(x.slug) && <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-green-800"><CheckCircle2 className="size-3.5" /> Visto</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {siguiente && <Link href={hrefTutorial(siguiente.slug)} className="mt-4 flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white text-sm font-semibold hover:bg-slate-50">Siguiente tutorial <ArrowRight className="size-4" /></Link>}
        </aside>
      </main>
    </div>
  );
}
