import Link from "next/link";
import { ArrowLeft, BarChart3, Blocks, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";

export function DocenteHeader({ tab }: { tab: "seguimiento" | "constructor" | "capi" }) {
  const tabs = [
    { id: "seguimiento", label: "Seguimiento Alumnos", icon: BarChart3, href: "/docente?tab=seguimiento" },
    { id: "constructor", label: "Constructor de Módulos", icon: Blocks, href: "/docente?tab=constructor" },
    { id: "capi", label: "Estudio Capi", icon: Sparkles, href: "/docente/capi" },
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/cursos" className="flex items-center gap-3" title="Volver a mis cursos">
          <Logo />
          <span className="h-7 w-px bg-line" aria-hidden />
        </Link>
        <Link href="/curso" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-3.5 text-sm font-semibold hover:bg-slate-50">
          <ArrowLeft className="size-4" /> Vista Alumno
        </Link>
        <h1 className="mr-auto text-lg font-bold sm:text-xl">Panel Docente • Gestión y Analítica LMS</h1>
        <nav className="flex gap-2" aria-label="Secciones del panel">
          {tabs.map((t) => (
            <Link
              key={t.id}
              href={t.href}
              aria-current={tab === t.id ? "page" : undefined}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors",
                tab === t.id ? "bg-brand text-white shadow-sm" : "border border-line bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              <t.icon className="size-4" /> <span className="hidden sm:inline">{t.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
