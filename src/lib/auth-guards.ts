import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export class NoAutorizado extends Error {
  constructor(msg = "No autorizado") {
    super(msg);
  }
}

/** Jerarquía global: ADMIN > DOCENTE > ESTUDIANTE. */
export const esAdmin = (rol?: string) => rol === "ADMIN";
export const esDocenteOAdmin = (rol?: string) => rol === "DOCENTE" || rol === "ADMIN";

/** Para páginas: redirige a /login si no hay sesión. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user;
}

/** Panel docente: DOCENTE o ADMIN (el permiso por curso se revisa en la página). */
export async function requireDocentePage() {
  const user = await requireUser();
  if (!esDocenteOAdmin(user.rol)) redirect("/cursos");
  return user;
}

export async function requireAdminPage() {
  const user = await requireUser();
  if (!esAdmin(user.rol)) redirect("/cursos");
  return user;
}

/** Para Server Actions y API: lanza error en vez de redirigir. */
export async function sesionActual() {
  const session = await auth();
  if (!session?.user?.id) throw new NoAutorizado("Debes iniciar sesión");
  return session.user;
}

export async function sesionDocente() {
  const user = await sesionActual();
  if (!esDocenteOAdmin(user.rol)) throw new NoAutorizado("Acción reservada para docentes");
  return user;
}

export async function sesionAdmin() {
  const user = await sesionActual();
  if (!esAdmin(user.rol)) throw new NoAutorizado("Acción reservada para administradores");
  return user;
}
