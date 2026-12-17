"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sesionAdmin } from "@/lib/auth-guards";
import { TEMAS_CURSO, slugificar } from "@/lib/catalogo";
import type { ActionResult } from "../types";

async function ejecutar<T>(fn: (admin: Awaited<ReturnType<typeof sesionAdmin>>) => Promise<T>): Promise<ActionResult<T>> {
  try {
    const admin = await sesionAdmin();
    const data = await fn(admin);
    revalidatePath("/admin", "layout");
    revalidatePath("/cursos");
    return { ok: true, data };
  } catch (e) {
    if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Datos inválidos." };
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, error: "Ya existe un registro con ese correo o identificador." };
    console.error("[admin]", e);
    return { ok: false, error: e instanceof Error ? e.message : "No se pudo guardar." };
  }
}

// ======================= CURSOS =======================
const cursoSchema = z.object({
  id: z.number().int().positive().optional(),
  titulo: z.string().trim().min(3, "El nombre del curso debe tener al menos 3 caracteres").max(200),
  slug: z.string().trim().max(80).optional(),
  descripcion: z.string().trim().max(2000).optional().nullable(),
  semestre: z.coerce.number().int().min(1, "Semestre entre 1 y 10").max(10, "Semestre entre 1 y 10"),
  tipo: z.string().trim().min(1).max(60),
  tema: z.enum(Object.keys(TEMAS_CURSO) as [keyof typeof TEMAS_CURSO, ...(keyof typeof TEMAS_CURSO)[]]),
  habilidades: z.string().max(500).default(""),
  estado: z.enum(["Borrador", "Proximamente", "Abierto"]),
});

export async function guardarCurso(input: z.input<typeof cursoSchema>) {
  return ejecutar(async () => {
    const { id, slug, habilidades, ...v } = cursoSchema.parse(input);
    const data = {
      ...v,
      slug: slugificar(slug || v.titulo),
      habilidades: habilidades.split(",").map((h) => h.trim()).filter(Boolean).slice(0, 10),
    };
    if (!data.slug) throw new Error("El identificador del curso no es válido.");
    const curso = id ? await prisma.curso.update({ where: { id }, data }) : await prisma.curso.create({ data });
    return { id: curso.id, slug: curso.slug };
  });
}

export async function eliminarCurso(idRaw: number) {
  return ejecutar(async () => {
    const id = z.number().int().positive().parse(idRaw);
    const modulos = await prisma.modulo.count({ where: { cursoId: id } });
    if (modulos > 0) throw new Error(`El curso tiene ${modulos} módulo(s). Bórralos primero en el Constructor o deja el curso en Borrador.`);
    await prisma.curso.delete({ where: { id } }); // borra también sus inscripciones
    return { id };
  });
}

// ======================= USUARIOS =======================
const rolSchema = z.enum(["ESTUDIANTE", "DOCENTE", "ADMIN"]);

const usuarioSchema = z.object({
  nombre: z.string().trim().min(3, "Escribe el nombre completo").max(120),
  correo: z.string().trim().toLowerCase().email("Correo inválido"),
  rol: rolSchema,
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(200),
});

export async function crearUsuario(input: z.input<typeof usuarioSchema>) {
  return ejecutar(async () => {
    const { password, ...v } = usuarioSchema.parse(input);
    const u = await prisma.usuario.create({ data: { ...v, passwordHash: await bcrypt.hash(password, 12) } });
    return { id: u.id };
  });
}

export async function cambiarRol(usuarioId: string, rolRaw: string) {
  return ejecutar(async (admin) => {
    const rol = rolSchema.parse(rolRaw);
    if (usuarioId === admin.id) throw new Error("No puedes cambiar tu propio rol (evita quedarte sin administrador).");
    await prisma.usuario.update({ where: { id: usuarioId }, data: { rol } });
    return { id: usuarioId };
  });
}

export async function cambiarNombre(usuarioId: string, nombreRaw: string) {
  return ejecutar(async () => {
    const nombre = z.string().trim().min(3, "Escribe el nombre completo").max(120).parse(nombreRaw);
    await prisma.usuario.update({ where: { id: usuarioId }, data: { nombre } });
    return { id: usuarioId };
  });
}

export async function restablecerPassword(usuarioId: string, passwordRaw: string) {
  return ejecutar(async () => {
    const password = z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(200).parse(passwordRaw);
    await prisma.usuario.update({ where: { id: usuarioId }, data: { passwordHash: await bcrypt.hash(password, 12) } });
    return { id: usuarioId };
  });
}
