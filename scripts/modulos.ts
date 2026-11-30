/**
 * Carga o actualiza los módulos del curso definidos en prisma/modulos/.
 *
 *   npm run modulos                 base local (.env)
 *   npm run prod:modulos            producción (.env.produccion)
 *
 * Opciones:
 *   --validar    sólo revisa el contenido, no toca la base de datos
 *   --publicar   deja todos los módulos cargados como Publicados (por defecto los nuevos quedan en Borrador)
 *   --forzar     reemplaza módulos aunque tengan progreso de estudiantes (¡se pierde ese progreso!)
 *   --excluir MOD-02   no toca el contenido de ese módulo (sólo su orden en el curso)
 */
import { PrismaClient } from "@prisma/client";
import { parseArgs } from "node:util";
import { cargarModulos, MODULOS, validarModulos } from "../prisma/modulos/cargar";

const { values } = parseArgs({
  options: {
    validar: { type: "boolean" },
    publicar: { type: "boolean" },
    forzar: { type: "boolean" },
    excluir: { type: "string", multiple: true },
  },
});

async function main() {
  const errores = validarModulos();
  const total = MODULOS.reduce(
    (acc, m) => {
      acc.lecciones += m.lecciones.length;
      for (const l of m.lecciones) for (const it of l.items) { acc.items++; if (it.quiz) acc.preguntas += it.quiz.length; }
      return acc;
    },
    { lecciones: 0, items: 0, preguntas: 0 },
  );
  console.log(`→ Contenido: ${MODULOS.length} módulos, ${total.lecciones} lecciones, ${total.items} píldoras, ${total.preguntas} preguntas`);
  if (errores.length) {
    console.error("✗ Errores:\n  " + errores.join("\n  "));
    process.exit(1);
  }
  if (values.validar) {
    console.log("✓ Contenido válido");
    return;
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
    const excluir = (values.excluir ?? []).flatMap((x) => x.split(",")).map((x) => x.trim().toUpperCase()).filter(Boolean);
    await cargarModulos(prisma, { publicar: values.publicar, forzar: values.forzar, excluir });
    console.log("✓ Módulos cargados");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
