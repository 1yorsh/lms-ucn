/**
 * Agrega las cápsulas de video a los módulos que ya están en la base, sin borrar contenido
 * ni progreso de estudiantes (ver prisma/modulos/videos.ts).
 *
 *   npm run videos              base local (.env)
 *   npm run prod:videos         producción (.env.produccion)
 *   npm run prod:videos -- --modulo MOD-03 --modulo MOD-04   sólo esos módulos
 */
import { PrismaClient } from "@prisma/client";
import { parseArgs } from "node:util";
import { sincronizarVideos } from "../prisma/modulos/videos";

const { values } = parseArgs({ options: { modulo: { type: "string", multiple: true } } });

async function main() {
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
    await sincronizarVideos(prisma, { codigos });
    console.log("✓ Listo");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error("✗", e instanceof Error ? e.message : e);
  process.exit(1);
});
