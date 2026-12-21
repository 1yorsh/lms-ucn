"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { sesionDocente } from "@/lib/auth-guards";
import { TUTORIALES } from "@/lib/tutoriales";
import type { ActionResult } from "../types";

/** Marca un tutorial como visto por el docente. Idempotente: conserva la primera fecha. */
export async function marcarTutorialVisto(slug: string): Promise<ActionResult> {
  try {
    const usuario = await sesionDocente();
    if (!TUTORIALES.some((t) => t.slug === slug)) return { ok: false, error: "Ese tutorial no existe." };
    await prisma.tutorialVisto.upsert({
      where: { usuarioId_slug: { usuarioId: usuario.id, slug } },
      create: { usuarioId: usuario.id, slug },
      update: {},
    });
    revalidatePath("/docente/desarrollo", "layout");
    return { ok: true, data: undefined };
  } catch (e) {
    console.error("[tutoriales]", e);
    return { ok: false, error: "No se pudo guardar el avance." };
  }
}
