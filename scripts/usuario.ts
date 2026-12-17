/**
 * Gestión de usuarios desde la terminal (local o producción).
 *
 *   npm run usuario -- listar
 *   npm run usuario -- crear --correo ana@ucn.cl --nombre "Ana Pérez" --rol DOCENTE
 *   npm run usuario -- password --correo ana@ucn.cl
 *   npm run usuario -- rol --correo ana@ucn.cl --rol ADMIN          (ADMIN | DOCENTE | ESTUDIANTE)
 *   npm run usuario -- inscribir --correo ana@ucn.cl --curso gestion-capital-humano [--rol DOCENTE]
 *   npm run usuario -- nombre --correo ana@ucn.cl --nombre "ANA PÉREZ"
 *   npm run usuario -- nombre --correo ana@ucn.cl --mayusculas      (pasa el nombre actual a MAYÚSCULAS)
 *   npm run usuario -- eliminar --correo ana@ucn.cl
 *   npm run usuario -- reiniciar --correo ana@ucn.cl               (borra todo su progreso)
 *   npm run usuario -- reiniciar --correo ana@ucn.cl --modulo MOD-03 (sólo ese módulo)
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
    modulo: { type: "string" },
    curso: { type: "string" },
    si: { type: "boolean" },
    mayusculas: { type: "boolean" },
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
  if (rol !== "ESTUDIANTE" && rol !== "DOCENTE" && rol !== "ADMIN") salir("--rol debe ser ADMIN, DOCENTE o ESTUDIANTE");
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
    case "inscribir": {
      const correo = exigirCorreo();
      const slug = values.curso?.trim();
      if (!slug) salir("Falta --curso (ej. gestion-capital-humano)");
      const rolCurso = (values.rol ?? "ESTUDIANTE").toUpperCase();
      if (rolCurso !== "ESTUDIANTE" && rolCurso !== "DOCENTE") salir("--rol debe ser DOCENTE o ESTUDIANTE");
      const [usuario, curso] = await Promise.all([
        prisma.usuario.findUnique({ where: { correo } }),
        prisma.curso.findUnique({ where: { slug: slug! } }),
      ]);
      if (!usuario) salir(`No existe el usuario ${correo}`);
      if (!curso) salir(`No existe el curso ${slug}. Cursos: ${(await prisma.curso.findMany()).map((c) => c.slug).join(", ")}`);
      await prisma.inscripcion.upsert({
        where: { usuarioId_cursoId: { usuarioId: usuario!.id, cursoId: curso!.id } },
        create: { usuarioId: usuario!.id, cursoId: curso!.id, rol: rolCurso as "DOCENTE" | "ESTUDIANTE" },
        update: { rol: rolCurso as "DOCENTE" | "ESTUDIANTE" },
      });
      console.log(`✓ ${correo} inscrito en ${curso!.titulo} como ${rolCurso}`);
      break;
    }
    case "nombre": {
      const correo = exigirCorreo();
      const usuario = await prisma.usuario.findUnique({ where: { correo } });
      if (!usuario) salir(`No existe el usuario ${correo}`);
      const base = values.nombre?.trim() || (values.mayusculas ? usuario!.nombre : "");
      if (!base) salir('Indica --nombre "Nombre Apellido" o --mayusculas');
      const nombre = values.mayusculas ? base.toLocaleUpperCase("es-CL") : base;
      await prisma.usuario.update({ where: { correo }, data: { nombre } });
      console.log(`✓ ${correo}: "${usuario!.nombre}" → "${nombre}" (cierra sesión y vuelve a entrar para verlo)`);
      break;
    }
    case "eliminar": {
      const correo = exigirCorreo();
      await prisma.usuario.delete({ where: { correo } }).catch(noExiste(correo));
      console.log(`✓ Eliminado ${correo} (y su progreso)`);
      break;
    }
    case "reiniciar": {
      const correo = exigirCorreo();
      const usuario = await prisma.usuario.findUnique({ where: { correo } });
      if (!usuario) salir(`No existe el usuario ${correo}`);
      const where: { usuarioId: string; moduloId?: number } = { usuarioId: usuario!.id };
      let alcance = "todos los módulos";
      if (values.modulo) {
        const codigo = values.modulo.trim().toUpperCase();
        const modulo = await prisma.modulo.findFirst({ where: { codigo, curso: { slug: values.curso ?? "gestion-capital-humano" } } });
        if (!modulo) {
          const codigos = (await prisma.modulo.findMany({ orderBy: { orden: "asc" } })).map((m) => m.codigo);
          salir(`No existe el módulo ${codigo}. Módulos: ${codigos.join(", ")}`);
        }
        where.moduloId = modulo!.id;
        alcance = `${modulo!.codigo} ${modulo!.title}`;
      }
      const total = await prisma.progresoEstudiante.count({ where });
      if (total === 0) {
        console.log(`✓ ${correo} no tiene progreso en ${alcance}. No hay nada que borrar.`);
        break;
      }
      if (!values.si) {
        const rl = createInterface({ input: stdin, output: stdout });
        const r = await rl.question(
          `Se borrarán ${total} registros de progreso de ${correo} en ${alcance}. No se puede deshacer. Escribe SI para confirmar: `,
        );
        rl.close();
        if (r.trim().toUpperCase() !== "SI") salir("Cancelado, no se borró nada");
      }
      const { count } = await prisma.progresoEstudiante.deleteMany({ where });
      console.log(`✓ Progreso reiniciado: ${count} registros borrados de ${correo} (${alcance})`);
      break;
    }
    default:
      console.log("Comandos: listar | crear | password | rol | inscribir | nombre | eliminar | reiniciar  (ver encabezado de scripts/usuario.ts)");
  }
}

main().finally(() => prisma.$disconnect());
