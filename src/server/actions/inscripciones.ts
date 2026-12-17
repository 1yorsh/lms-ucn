"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { NoAutorizado, sesionActual } from "@/lib/auth-guards";
import { accesoCurso, exigirGestion } from "../services/permisos";
import type { ActionResult } from "../types";

export interface ResultadoInscripcion {
  agregados: string[];
  creados: string[];
  promovidos: string[];
  yaEstaban: string[];
  noEncontrados: string[];
  rechazados: string[];
  invalidos: string[];
}

const correoSchema = z.string().email();

/** "ana.perez@alumnos.ucn.cl" → "Ana Perez" (nombre provisorio; se puede cambiar después). */
const nombreDesdeCorreo = (correo: string) =>
  correo
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(" ");

function revalidar() {
  revalidatePath("/admin", "layout");
  revalidatePath("/docente");
  revalidatePath("/cursos");
}

/**
 * Inscribe una lista de correos en un curso.
 *  - rol DOCENTE: sólo ADMIN. Si la persona era ESTUDIANTE pasa a DOCENTE.
 *  - rol ESTUDIANTE: ADMIN o docente del curso. Con `passwordInicial` se crean las cuentas que no existan.
 */
export async function inscribir(input: {
  cursoId: number;
  correos: string;
  rol: "DOCENTE" | "ESTUDIANTE";
  passwordInicial?: string;
}): Promise<ActionResult<ResultadoInscripcion>> {
  try {
    const usuario = await sesionActual();
    const cursoId = z.number().int().positive().parse(input.cursoId);
    const rol = z.enum(["DOCENTE", "ESTUDIANTE"]).parse(input.rol);
    if (rol === "DOCENTE" && usuario.rol !== "ADMIN") throw new NoAutorizado("Sólo un administrador puede asignar docentes.");
    await exigirGestion(usuario, cursoId);

    const password = (input.passwordInicial ?? "").trim();
    if (password && password.length < 8) return { ok: false, error: "La contraseña inicial debe tener al menos 8 caracteres." };
    const passwordHash = password && rol === "ESTUDIANTE" ? await bcrypt.hash(password, 12) : null;

    const lista = [...new Set(input.correos.split(/[\s,;]+/).map((c) => c.trim().toLowerCase()).filter(Boolean))];
    if (!lista.length) return { ok: false, error: "Escribe al menos un correo." };
    if (lista.length > 500) return { ok: false, error: "Máximo 500 correos por vez." };

    const r: ResultadoInscripcion = { agregados: [], creados: [], promovidos: [], yaEstaban: [], noEncontrados: [], rechazados: [], invalidos: [] };
    for (const correo of lista) {
      if (!correoSchema.safeParse(correo).success) {
        r.invalidos.push(correo);
        continue;
      }
      let persona = await prisma.usuario.findUnique({ where: { correo }, select: { id: true, rol: true } });
      if (!persona) {
        if (!passwordHash) {
          r.noEncontrados.push(correo);
          continue;
        }
        persona = await prisma.usuario.create({ data: { correo, nombre: nombreDesdeCorreo(correo), rol: "ESTUDIANTE", passwordHash }, select: { id: true, rol: true } });
        r.creados.push(correo);
      }
      if (rol === "DOCENTE" && persona.rol === "ESTUDIANTE") {
        await prisma.usuario.update({ where: { id: persona.id }, data: { rol: "DOCENTE" } });
        r.promovidos.push(correo);
      }

      const previa = await prisma.inscripcion.findUnique({ where: { usuarioId_cursoId: { usuarioId: persona.id, cursoId } } });
      if (previa?.rol === rol) {
        r.yaEstaban.push(correo);
        continue;
      }
      // Un docente no puede "bajar" a otro docente a estudiante: eso lo decide el administrador.
      if (previa && usuario.rol !== "ADMIN") {
        r.rechazados.push(correo);
        continue;
      }
      await prisma.inscripcion.upsert({
        where: { usuarioId_cursoId: { usuarioId: persona.id, cursoId } },
        create: { usuarioId: persona.id, cursoId, rol },
        update: { rol },
      });
      r.agregados.push(correo);
    }
    revalidar();
    return { ok: true, data: r };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "No se pudo inscribir." };
  }
}

/** Quita a una persona del curso. El progreso del estudiante se conserva por si se vuelve a inscribir. */
export async function quitarInscripcion(inscripcionId: number): Promise<ActionResult<{ id: number }>> {
  try {
    const usuario = await sesionActual();
    const id = z.number().int().positive().parse(inscripcionId);
    const ins = await prisma.inscripcion.findUniqueOrThrow({ where: { id } });
    if (ins.rol === "DOCENTE" && usuario.rol !== "ADMIN") throw new NoAutorizado("Sólo un administrador puede quitar docentes.");
    await exigirGestion(usuario, ins.cursoId);
    if (ins.usuarioId === usuario.id && (await accesoCurso(usuario, ins.cursoId)) === "DOCENTE") {
      throw new NoAutorizado("No puedes quitarte a ti mismo del curso.");
    }
    await prisma.inscripcion.delete({ where: { id } });
    revalidar();
    return { ok: true, data: { id } };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "No se pudo quitar." };
  }
}
