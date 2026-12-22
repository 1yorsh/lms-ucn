import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { requireAdminPage } from "@/lib/auth-guards";
import { ESTADO_CURSO_LABEL } from "@/lib/catalogo";
import { getCursosAdmin, getUsuarios } from "@/server/queries/admin";
import { getTutoriales } from "@/server/queries/tutoriales";
import { ListaTutoriales } from "@/components/admin/lista-tutoriales";
import { AdminHeader } from "@/components/admin/admin-header";
import { TablaUsuarios } from "@/components/admin/tabla-usuarios";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Administración" };

const TONO_ESTADO = { Abierto: "success", Proximamente: "neutral", Borrador: "warning" } as const;

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const admin = await requireAdminPage();
  const pedido = (await searchParams).tab;
  const tab = pedido === "usuarios" || pedido === "tutoriales" ? pedido : "cursos";

  if (tab === "tutoriales") {
    const tutoriales = await getTutoriales({ incluirEscondidos: true });
    return (
      <div className="flex min-h-dvh flex-col">
        <AdminHeader tab={tab} />
        <main className="mx-auto w-full max-w-[1100px] flex-1 space-y-6 p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">Tutoriales para docentes</h2>
              <p className="mt-1 text-sm text-muted">
                Lo que cambies aquí se ve de inmediato en <Link href="/docente/desarrollo" className="font-semibold text-brand hover:underline">Desarrollo docente</Link>.
              </p>
            </div>
            <Link href="/admin/tutoriales/nuevo" className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover">
              <Plus className="size-4" /> Nuevo tutorial
            </Link>
          </div>
          <ListaTutoriales tutoriales={tutoriales} />
        </main>
      </div>
    );
  }

  if (tab === "usuarios") {
    const usuarios = await getUsuarios();
    return (
      <div className="flex min-h-dvh flex-col">
        <AdminHeader tab={tab} />
        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-6">
          <TablaUsuarios usuarios={usuarios} yo={admin.id} />
        </main>
      </div>
    );
  }

  const cursos = await getCursosAdmin();
  return (
    <div className="flex min-h-dvh flex-col">
      <AdminHeader tab={tab} />
      <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">Cursos del portafolio</h2>
            <p className="mt-1 text-sm text-muted">Crea un curso, asígnale su docente y luego el docente (o tú) inscribe a los estudiantes.</p>
          </div>
          <Link href="/admin/cursos/nuevo" className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover">
            <Plus className="size-4" /> Nuevo curso
          </Link>
        </div>

        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-white">
          {cursos.map((c) => (
            <li key={c.id}>
              <Link href={`/admin/cursos/${c.id}`} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 hover:bg-slate-50">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    {c.titulo} <Badge tone={TONO_ESTADO[c.estado]}>{ESTADO_CURSO_LABEL[c.estado]}</Badge>
                  </p>
                  <p className="text-xs text-muted">
                    {c.semestre}.º semestre · {c.tipo} · {c.modulos} módulo{c.modulos === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="text-sm">
                  <p className="text-xs text-muted">Docente</p>
                  <p className={c.docentes.length ? "font-medium" : "font-medium text-amber-700"}>{c.docentes.join(", ") || "Sin asignar"}</p>
                </div>
                <div className="w-24 text-sm">
                  <p className="text-xs text-muted">Estudiantes</p>
                  <p className="font-medium">{c.estudiantes}</p>
                </div>
                <ChevronRight className="size-5 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
          {cursos.length === 0 && <li className="p-10 text-center text-muted">Aún no hay cursos. Crea el primero con “Nuevo curso”.</li>}
        </ul>
      </main>
    </div>
  );
}
