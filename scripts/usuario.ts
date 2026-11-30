/**
 * Gestión de usuarios desde la terminal (local o producción).
 *
 *   npm run usuario -- listar
 *   npm run usuario -- crear --correo ana@ucn.cl --nombre "Ana Pérez" --rol DOCENTE
 *   npm run usuario -- password --correo ana@ucn.cl
 *   npm run usuario -- rol --correo ana@ucn.cl --rol ESTUDIANTE
 *   npm run usuario -- eliminar --correo ana@ucn.cl
 *
 * Para producción usa `npm run prod:usuario -- ...` (lee .env.produccion).
 * Si no pasas --password, se pide por teclado (no queda en el historial).
 */
import { PrismaClient, type Rol } from "@prisma/client";
import bcrypt from "bcryptjs";
import { parseArgs } from "node:util";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const prisma = new PrismaClient();

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    correo: { type: "string" },
    nombre: { type: "string" },
    rol: { type: "string" },
    password: { type: "string" },
  },
});
const comando = positionals[0] ?? "ayuda";

function exigirCorreo() {
  const correo = values.correo?.trim().toLowerCase();
  if (!correo || !correo.includes("@")) salir("Falta --correo");
  return correo!;
}

function exigirRol(): Rol {
  const rol = (values.rol ?? "ESTUDIANTE").toUpperCase();
  if (rol !== "ESTUDIANTE" && rol !== "DOCENTE") salir("--rol debe ser ESTUDIANTE o DOCENTE");
  return rol as Rol;
}

async function pedirPassword(): Promise<string> {
  if (values.password) return values.password;
  const rl = createInterface({ input: stdin, output: stdout });
  const p = await rl.question("Nueva contraseña (mínimo 10 caracteres): ");
  rl.close();
  return p.trim();
}

/** Sólo traduce "registro no encontrado" (P2025); cualquier otro error se muestra tal cual. */
function noExiste(correo: string) {
  return (e: unknown): never => {
    if ((e as { code?: string })?.code === "P2025") salir(`No existe el usuario ${correo}`);
    throw e;
  };
}

function salir(msg: string): never {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

async function main() {
  try {
    const u = new URL(process.env.DATABASE_URL ?? "");
    console.log(`→ Base de datos: ${u.hostname}${u.pathname}`);
  } catch {
    salir("DATABASE_URL no está definida (¿falta .env o .env.produccion?)");
  }
  switch (comando) {
    case "listar": {
      const usuarios = await prisma.usuario.findMany({
        orderBy: [{ rol: "asc" }, { correo: "asc" }],
        include: { _count: { select: { progresos: true } } },
      });
      console.table(
        usuarios.map((u) => ({
          correo: u.correo,
          nombre: u.nombre,
          rol: u.rol,
          "con contraseña": u.passwordHash ? "sí" : "no (Microsoft)",
          progresos: u._count.progresos,
        })),
      );
      break;
    }
    case "crear": {
      const correo = exigirCorreo();
      const nombre = values.nombre?.trim() || salir('Falta --nombre "Nombre Apellido"');
      const rol = exigirRol();
      const password = await pedirPassword();
      if (password.length < 10) salir("La contraseña debe tener al menos 10 caracteres");
      const passwordHash = await bcrypt.hash(password, 12);
      const u = await prisma.usuario.upsert({
        where: { correo },
        update: { nombre, rol, passwordHash },
        create: { correo, nombre, rol, passwordHash },
      });
      console.log(`✓ Usuario listo: ${u.correo} (${u.rol})`);
      break;
    }
    case "password": {
      const correo = exigirCorreo();
      const password = await pedirPassword();
      if (password.length < 10) salir("La contraseña debe tener al menos 10 caracteres");
      await prisma.usuario
        .update({ where: { correo }, data: { passwordHash: await bcrypt.hash(password, 12) } })
        .catch(noExiste(correo));
      console.log(`✓ Contraseña actualizada para ${correo}`);
      break;
    }
    case "rol": {
      const correo = exigirCorreo();
      const rol = exigirRol();
      await prisma.usuario.update({ where: { correo }, data: { rol } }).catch(noExiste(correo));
      console.log(`✓ ${correo} ahora es ${rol} (vuelve a iniciar sesión para que aplique)`);
      break;
    }
    case "eliminar": {
      const correo = exigirCorreo();
      await prisma.usuario.delete({ where: { correo } }).catch(noExiste(correo));
      console.log(`✓ Eliminado ${correo} (y su progreso)`);
      break;
    }
    default:
      console.log("Comandos: listar | crear | password | rol | eliminar  (ver encabezado de scripts/usuario.ts)");
  }
}

main().finally(() => prisma.$disconnect());
