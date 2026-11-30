import type { Metadata } from "next";
import { BookX } from "lucide-react";
import Link from "next/link";
import { requireUser } from "@/lib/auth-guards";
import { getCompletadosRecientes, getModuloCurso, getModulos, getProgresoModulo } from "@/server/queries/curso";
import { CourseShell } from "@/components/curso/course-shell";

export const metadata: Metadata = { title: "Mi curso" };

export default async function CursoPage({ searchParams }: { searchParams: Promise<{ modulo?: string; item?: string }> }) {
  const user = await requireUser();
  const esDocente = user.rol === "DOCENTE";
  const params = await searchParams;

  const modulos = await getModulos(); // sólo publicados en el selector
  const solicitado = Number(params.modulo) || undefined;
  let modulo = solicitado ? await getModuloCurso(solicitado, { incluirBorradores: esDocente }) : null;
  if (!modulo && modulos[0]) modulo = await getModuloCurso(modulos[0].id);

  if (!modulo) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
        <BookX className="size-10 text-muted" />
        <h1 className="text-xl font-bold">Aún no hay módulos publicados</h1>
        <p className="max-w-sm text-sm text-muted">Cuando el equipo docente publique un módulo, aparecerá aquí.</p>
        {esDocente && <Link href="/docente?tab=constructor" className="text-sm font-semibold text-brand hover:underline">Ir al Constructor de Módulos</Link>}
      </main>
    );
  }

  const [progresos, recientes] = await Promise.all([getProgresoModulo(user.id, modulo.id), getCompletadosRecientes(user.id)]);

  return (
    <CourseShell
      key={modulo.id}
      modulo={modulo}
      modulos={modulos}
      progresosIniciales={progresos}
      recientesIniciales={recientes}
      itemSolicitado={Number(params.item) || null}
      usuario={{ nombre: user.name ?? user.email ?? "Usuario", correo: user.email ?? "", imagen: user.image ?? null, esDocente }}
    />
  );
}
