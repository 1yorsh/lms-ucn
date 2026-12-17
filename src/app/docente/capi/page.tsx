import type { Metadata } from "next";
import { requireDocentePage } from "@/lib/auth-guards";
import { DocenteHeader } from "@/components/docente/docente-header";
import { EstudioCapi } from "@/components/capi/estudio-capi";

export const metadata: Metadata = { title: "Estudio Capi" };

export default async function EstudioCapiPage() {
  await requireDocentePage();
  return (
    <div className="flex min-h-dvh flex-col">
      <DocenteHeader tab="capi" />
      <EstudioCapi />
    </div>
  );
}
