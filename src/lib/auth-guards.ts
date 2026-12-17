import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export class NoAutorizado extends Error {
  constructor(msg = "No autorizado") {
    super(msg);
  }
}

/** Para páginas: redirige a /login si no hay sesión. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user;
}

export async function requireDocentePage() {
  const user = await requireUser();
  if (user.rol !== "DOCENTE") redirect("/cursos");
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
  if (user.rol !== "DOCENTE") throw new NoAutorizado("Acción reservada para docentes");
  return user;
}
