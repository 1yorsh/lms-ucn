import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { UCN } from "@/components/ui/marca-ucn";
import { MenuUsuario } from "@/components/curso/course-header";
import { cn } from "@/lib/utils";

/** Encabezado común de "Explorar cursos" y "Desarrollo docente". */
export function HeaderPortafolio({ activo, user }: { activo: "cursos" | "desarrollo"; user: { rol: string; name?: string | null; email?: string | null; image?: string | null } }) {
  const esAdmin = user.rol === "ADMIN";
  const enlaces = [
    { id: "cursos", href: "/cursos", texto: "Explorar cursos" },
    ...(user.rol !== "ESTUDIANTE" ? [{ id: "desarrollo", href: "/docente/desarrollo", texto: "Desarrollo docente" }] : []),
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
        <Link href="/cursos" className="flex shrink-0 items-center gap-3" title={UCN.nombre}>
          <Logo />
          <span className="hidden leading-tight sm:block">
            <span className="block text-sm font-bold">LMS UCN</span>
            <span className="block text-xs text-muted">Ingeniería Civil Industrial</span>
          </span>
        </Link>
        <nav className="ml-1 flex items-center gap-1 md:ml-4" aria-label="Principal">
          {enlaces.map((e) => (
            <Link key={e.id} href={e.href} aria-current={activo === e.id ? "page" : undefined}
              className={cn("rounded-lg px-2 py-2 text-[13px] font-semibold whitespace-nowrap sm:px-3 sm:text-sm", e.id === "cursos" && "hidden md:block", activo === e.id ? "text-brand" : "text-slate-600 hover:bg-slate-50")}>
              {e.texto}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {esAdmin && (
            <Link href="/admin" className="hidden h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-slate-800 sm:inline-flex">
              <ShieldCheck className="size-4" /> Administración
            </Link>
          )}
          <MenuUsuario usuario={{ nombre: user.name ?? user.email ?? "Usuario", correo: user.email ?? "", imagen: user.image ?? null, panelDocente: null, esAdmin }} />
        </div>
      </div>
    </header>
  );
}
