/**
 * Agrega la ampliación semanal del curso (lecturas complementarias, actividades interactivas
 * e hitos del trabajo aplicado) a los módulos que YA están en la base, sin borrar contenido
 * ni progreso de estudiantes. No toca los videos. Es seguro ejecutarlo varias veces.
 *
 *   npm run contenido              base local (.env)
 *   npm run prod:contenido         producción (.env.produccion)
 *   npm run prod:contenido -- --modulo MOD-01    sólo ese módulo
 *   npm run prod:contenido -- --actualizar       además reescribe el texto de las píldoras de la
 *                                                ampliación que ya existen (no toca las del docente)
 */
import { PrismaClient } from "@prisma/client";
import { parseArgs } from "node:util";
import { validarModulos } from "../prisma/modulos/cargar";
import { sincronizarContenido } from "../prisma/modulos/videos";

const { values } = parseArgs({ options: { modulo: { type: "string", multiple: true }, actualizar: { type: "boolean" } } });

async function main() {
  const errores = validarModulos();
  if (errores.length) {
    console.error("✗ Errores en el contenido:\n  " + errores.join("\n  "));
    process.exit(1);
  }
  try {
    const u = new URL(process.env.DATABASE_URL ?? "");
    console.log(`→ Base de datos: ${u.hostname}${u.pathname}`);
  } catch {
    console.error("✗ DATABASE_URL no está definida (¿falta .env o .env.produccion?)");
    process.exit(1);
  }
  const prisma = new PrismaClient();
  try {
    const codigos = (values.modulo ?? []).flatMap((x) => x.split(",")).map((x) => x.trim().toUpperCase()).filter(Boolean);
    await sincronizarContenido(prisma, { codigos, crear: (it) => !!it.nueva && it.tipo !== "Video", actualizar: values.actualizar });
    console.log("✓ Listo");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("✗", e instanceof Error ? e.message : e);
  process.exit(1);
});
