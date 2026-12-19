// Build de Vercel. En el deploy de PRODUCCIÓN aplica las migraciones pendientes antes de compilar,
// así no hay que correr `prod:migrate` a mano. En previews (ramas de PR) NO toca la base:
// una rama sin mergear nunca debe cambiar la estructura de la base de producción.
import { execSync } from "node:child_process";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
const entorno = process.env.VERCEL_ENV ?? "local";

run("prisma generate");
if (entorno === "production") {
  if (!process.env.DIRECT_URL) {
    console.error("✖ Falta la variable DIRECT_URL (conexión directa a Neon) en Vercel → Settings → Environment Variables (Production).");
    process.exit(1);
  }
  console.log("▶ Producción: aplicando migraciones pendientes (prisma migrate deploy)…");
  run("prisma migrate deploy");
} else {
  console.log(`▶ Entorno "${entorno}": no se aplican migraciones.`);
}
run("next build");
