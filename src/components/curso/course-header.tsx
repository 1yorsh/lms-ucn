"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LayoutDashboard, LibraryBig, LogOut, Menu, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/ui/logo";
import { logoutAction } from "@/app/login/actions";
import type { ModuloCurso } from "@/server/types";

export interface UsuarioHeader {
  /** Sólo lo necesita el visor del curso (carpeta de las entregas). */
  id?: string;
  nombre: string;
  correo: string;
  imagen: string | null;
  /** Enlace al panel docente del curso actual (null si el usuario no lo gestiona). */
  panelDocente: string | null;
  esAdmin: boolean;
}

export function CourseHeader({
  modulo,
  completados,
  total,
  usuario,
  onToggleSidebar,
}: {
  modulo: ModuloCurso;
  completados: number;
  total: number;
  usuario: UsuarioHeader;
  onToggleSidebar: () => void;
}) {
  return (
    <header className="z-50 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-white px-3 sm:px-5">
      <button onClick={onToggleSidebar} className="rounded-lg p-2 text-ink hover:bg-slate-100" aria-label="Mostrar u ocultar el temario">
        <Menu className="size-5" />
      </button>
      <Link href="/cursos" className="hidden shrink-0 items-center gap-3 sm:flex" title="Volver a mis cursos">
        <Logo />
        <span className="h-7 w-px bg-line" aria-hidden />
      </Link>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="shrink-0 rounded-md bg-ink px-2 py-0.5 text-xs font-bold tracking-wide text-white">{modulo.codigo}</span>
        <h1 className="truncate text-sm font-bold sm:text-lg">{modulo.title}</h1>
        {modulo.estado === "Borrador" && <Badge tone="warning">Vista previa · Borrador</Badge>}
      </div>

      <div className="hidden items-center rounded-lg bg-brand-soft px-3 py-1.5 text-sm font-semibold text-brand md:flex" aria-live="polite">
        Avance: {completados} / {total} completados
      </div>
      <div className="rounded-lg bg-brand-soft px-2 py-1 text-xs font-bold text-brand md:hidden">{completados}/{total}</div>

      {usuario.panelDocente && (
        <Link href={usuario.panelDocente} className="hidden h-10 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-slate-800 sm:inline-flex">
          <LayoutDashboard className="size-4" /> Panel Docente
        </Link>
      )}
      <MenuUsuario usuario={usuario} />
    </header>
  );
}

export function MenuUsuario({ usuario }: { usuario: UsuarioHeader }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fn = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setAbierto(false);
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setAbierto((v) => !v)}
        className="flex items-center gap-2.5 rounded-full border border-line py-1 pr-1 pl-1 hover:bg-slate-50 lg:pr-4"
        aria-haspopup="menu"
        aria-expanded={abierto}
      >
        <Avatar nombre={usuario.nombre} src={usuario.imagen} />
        <span className="hidden text-left leading-tight lg:block">
          <span className="block text-sm font-semibold">{usuario.nombre}</span>
          <span className="block text-xs text-muted">{usuario.correo}</span>
        </span>
      </button>
      {abierto && (
        <div role="menu" className="absolute right-0 mt-2 w-60 animate-slide-up rounded-xl border border-line bg-white p-1.5 shadow-lg">
          <div className="px-3 py-2 lg:hidden">
            <p className="text-sm font-semibold">{usuario.nombre}</p>
            <p className="truncate text-xs text-muted">{usuario.correo}</p>
          </div>
          <Link href="/cursos" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100">
            <LibraryBig className="size-4" /> Mis cursos
          </Link>
          {usuario.panelDocente && (
            <Link href={usuario.panelDocente} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 sm:hidden">
              <LayoutDashboard className="size-4" /> Panel Docente
            </Link>
          )}
          {usuario.esAdmin && (
            <Link href="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100">
              <ShieldCheck className="size-4" /> Administración
            </Link>
          )}
          <form action={logoutAction}>
            <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger hover:bg-danger-soft">
              <LogOut className="size-4" /> Cerrar sesión
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
