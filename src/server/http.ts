import "server-only";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

export const json = <T>(data: T, init?: ResponseInit) => NextResponse.json(data, init);
export const error = (status: number, message: string) => NextResponse.json({ error: message }, { status });

/** Devuelve el usuario de la sesión o una respuesta 401/403 lista para retornar. */
export async function usuarioApi(rol?: "DOCENTE" | "ADMIN") {
  const session = await auth();
  if (!session?.user?.id) return { res: error(401, "No autenticado") } as const;
  const r = session.user.rol;
  if (rol === "ADMIN" && r !== "ADMIN") return { res: error(403, "Requiere rol ADMIN") } as const;
  if (rol === "DOCENTE" && r !== "DOCENTE" && r !== "ADMIN") return { res: error(403, "Requiere rol DOCENTE") } as const;
  return { user: session.user } as const;
}

export function parseId(v: string | null) {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
}
