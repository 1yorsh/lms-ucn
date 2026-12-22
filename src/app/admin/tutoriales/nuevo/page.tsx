import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth-guards";
import { AdminHeader } from "@/components/admin/admin-header";
import { FormTutorial } from "@/components/admin/form-tutorial";

export const metadata: Metadata = { title: "Nuevo tutorial" };

export default async function NuevoTutorialPage() {
  await requireAdminPage();
  return (
    <div className="flex min-h-dvh flex-col">
      <AdminHeader tab="tutoriales" />
      <main className="mx-auto w-full max-w-[1100px] flex-1 p-4 sm:p-6">
        <FormTutorial tutorial={null} />
      </main>
    </div>
  );
}
