/**
 * Carga o actualiza los módulos del curso definidos en prisma/modulos/.
 *
 *   npm run modulos                 base local (.env)
 *   npm run prod:modulos            producción (.env.produccion)
 *
 * Opciones: --borrador (deja los módulos nuevos sin publicar) · --forzar (reemplaza aunque haya avance).
 * Es seguro ejecutarlo varias veces: no toca módulos con avance de estudiantes ni duplica ítems.
 */
import { PrismaClient } from "@prisma/client";
import { importarModulos } from "../prisma/modulos/importar";

const prisma = new PrismaClient();

async function main() {
  const url = process.env.DATABASE_URL ?? "";
  try {
    const u = new URL(url);
    console.log(`→ Base de datos: ${u.hostname}${u.pathname}`);
  } catch {
    console.error("✗ Falta DATABASE_URL");
    process.exit(1);
  }
  await importarModulos(prisma, {
    forzar: process.argv.includes("--forzar"),
    borrador: process.argv.includes("--borrador"),
  });
  const resumen = await prisma.modulo.findMany({ orderBy: { orden: "asc" }, include: { _count: { select: { lecciones: true, items: true } } } });
  console.log("\nMódulos en la base:");
  for (const m of resumen) console.log(`  ${m.orden}. ${m.codigo} · ${m.title} · ${m.estado} · ${m._count.lecciones} lecciones, ${m._count.items} ítems`);
}

main()
  .catch((e) => {
    console.error("✗", e instanceof Error ? e.message : e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
