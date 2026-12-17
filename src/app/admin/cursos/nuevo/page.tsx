import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth-guards";
import { AdminHeader } from "@/components/admin/admin-header";
import { FormCurso } from "@/components/admin/form-curso";

export const metadata: Metadata = { title: "Nuevo curso" };

export default async function NuevoCursoPage() {
  await requireAdminPage();
  return (
    <div className="flex min-h-dvh flex-col">
      <AdminHeader tab="cursos" />
      <main className="mx-auto w-full max-w-3xl flex-1 p-4 sm:p-6">
        <FormCurso curso={null} />
      </main>
    </div>
  );
}
