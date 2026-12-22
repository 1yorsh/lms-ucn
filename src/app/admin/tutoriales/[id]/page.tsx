import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth-guards";
import { getTutoriales } from "@/server/queries/tutoriales";
import { AdminHeader } from "@/components/admin/admin-header";
import { FormTutorial } from "@/components/admin/form-tutorial";

export const metadata: Metadata = { title: "Editar tutorial" };

export default async function EditarTutorialPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const id = Number((await params).id);
  const tutorial = (await getTutoriales({ incluirEscondidos: true })).find((t) => t.id === id);
  if (!tutorial) notFound();
  return (
    <div className="flex min-h-dvh flex-col">
      <AdminHeader tab="tutoriales" />
      <main className="mx-auto w-full max-w-[1100px] flex-1 p-4 sm:p-6">
        <FormTutorial tutorial={tutorial} />
      </main>
    </div>
  );
}
