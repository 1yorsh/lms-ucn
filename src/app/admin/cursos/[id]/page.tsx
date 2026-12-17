import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, LayoutDashboard } from "lucide-react";
import { requireAdminPage } from "@/lib/auth-guards";
import { hrefCurso, hrefPanelDocente } from "@/lib/catalogo";
import { getCurso, getInscritos } from "@/server/queries/admin";
import { AdminHeader } from "@/components/admin/admin-header";
import { FormCurso } from "@/components/admin/form-curso";
import { GestionInscritos } from "@/components/admin/gestion-inscritos";

export const metadata: Metadata = { title: "Curso" };

export default async function CursoAdminPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const id = Number((await params).id);
  const curso = Number.isInteger(id) ? await getCurso(id) : null;
  if (!curso) notFound();
  const { docentes, estudiantes } = await getInscritos(curso.id);

  return (
    <div className="flex min-h-dvh flex-col">
      <AdminHeader tab="cursos" />
      <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
            <ArrowLeft className="size-4" /> Cursos
          </Link>
          <h2 className="mr-auto text-2xl font-bold">{curso.titulo}</h2>
          <Link href={hrefCurso(curso.slug)} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold hover:bg-slate-50">
            <Eye className="size-4" /> Ver curso
          </Link>
          <Link href={hrefPanelDocente(curso.slug)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-slate-800">
            <LayoutDashboard className="size-4" /> Panel docente
          </Link>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <FormCurso curso={{ ...curso, modulos: curso._count.modulos }} />
          <div className="space-y-5">
            <GestionInscritos cursoId={curso.id} rol="DOCENTE" personas={docentes} />
            <GestionInscritos cursoId={curso.id} rol="ESTUDIANTE" personas={estudiantes} />
          </div>
        </div>
      </main>
    </div>
  );
}
