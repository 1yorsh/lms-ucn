import Link from "next/link";
import { ArrowLeft, BookOpen, CirclePlay, ShieldCheck, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";

export function AdminHeader({ tab }: { tab: "cursos" | "usuarios" | "tutoriales" }) {
  const tabs = [
    { id: "cursos", label: "Cursos", icon: BookOpen, href: "/admin" },
    { id: "usuarios", label: "Usuarios y roles", icon: Users, href: "/admin?tab=usuarios" },
    { id: "tutoriales", label: "Tutoriales", icon: CirclePlay, href: "/admin?tab=tutoriales" },
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/cursos" className="flex items-center gap-3" title="Volver a mis cursos">
          <Logo />
          <span className="h-7 w-px bg-line" aria-hidden />
        </Link>
        <Link href="/cursos" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-3.5 text-sm font-semibold hover:bg-slate-50">
          <ArrowLeft className="size-4" /> Portafolio
        </Link>
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold sm:text-xl">
          <ShieldCheck className="size-5 text-brand" aria-hidden /> Administración
        </h1>
        <nav className="flex gap-2" aria-label="Secciones de administración">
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
              <t.icon className="size-4" /> <span className="hidden md:inline">{t.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
