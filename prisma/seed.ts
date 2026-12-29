/**
 * Seed: importa la estructura exportada de SharePoint (prisma/data/LMS_*.csv),
 * completa los marcadores con contenido de ejemplo (seed-data.ts) y crea
 * usuarios de prueba con progreso parcial.
 *
 *   npm run db:seed        local: crea contenido + usuarios demo (sólo si la BD está vacía)
 *   npm run db:reseed      local: BORRA todo y vuelve a crear
 *   npm run prod:seed      producción: contenido + 1 docente real (DOCENTE_* en .env.produccion),
 *                          sin estudiantes demo. Se niega a correr si la BD ya tiene datos.
 */
import { PrismaClient, type TipoContenido, type EstadoModulo } from "@prisma/client";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CONTENIDO, VIDEO_DEMO } from "./seed-data";
import { asegurarSemanasGCH } from "./modulos/semanas";
import { cargarModulos } from "./modulos/cargar";
import { asegurarCursos, asegurarIntroGCH, cursoGCH } from "./modulos/cursos";

const prisma = new PrismaClient();
export const PASSWORD_DEMO = "Lms2026!";

// ---------- Lector CSV mínimo (comillas, comas y BOM de Excel/SharePoint) ----------
function leerCsv(nombre: string): Record<string, string>[] {
  const texto = readFileSync(join(__dirname, "data", nombre), "utf8").replace(/^﻿/, "");
  const filas: string[][] = [];
  let fila: string[] = [];
  let campo = "";
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ",") { fila.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      fila.push(campo); campo = "";
      if (fila.some((f) => f !== "")) filas.push(fila);
      fila = [];
    } else campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  const [cabecera, ...datos] = filas;
  return datos.map((f) => Object.fromEntries(cabecera.map((h, i) => [h.trim(), (f[i] ?? "").trim()])));
}

/** Los marcadores del prototipo ("[NO_APLICA]", "[PEGAR_...]") se tratan como vacíos. */
const valor = (v: string | undefined) => (!v || /^\[.*\]$/.test(v) ? null : v);
const prefijo = (title: string) => title.match(/^(\d+\.\d+)/)?.[1] ?? "";

const haceDias = (dias: number, hora = 10, min = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  d.setHours(hora, min, 0, 0);
  return d;
};

const RESET = process.argv.includes("--reset");
const PRODUCCION = process.argv.includes("--produccion");
/** Instalación con Docker: si la base ya tiene datos, termina sin error ni cambios. */
const SI_VACIA = process.argv.includes("--si-vacia");
/** Deja los módulos visibles para los estudiantes desde el inicio. */
const PUBLICADO = process.argv.includes("--publicado");
/** Con ingreso por Google el administrador no necesita contraseña propia. */
const CON_GOOGLE = !!process.env.AUTH_GOOGLE_ID;

let cargando = false;

async function main() {
  const destino = new URL(process.env.DATABASE_URL ?? "postgresql://?");
  console.log(`→ Base de datos: ${destino.hostname}${destino.pathname}${PRODUCCION ? "  (modo producción)" : ""}`);
  let existentes = (await prisma.usuario.count()) + (await prisma.modulo.count());
  // Una carga anterior que se cortó al principio (sólo el administrador, sin contenido) se repite completa.
  if (SI_VACIA && (await prisma.usuario.count()) <= 1 && (await prisma.itemContenido.count()) === 0) existentes = 0;
  if (existentes > 0 && SI_VACIA) {
    console.log("✓ La base ya tiene datos: no se cambió nada.");
    return;
  }
  if (existentes > 0 && !(RESET && !PRODUCCION)) {
    console.error(
      "✗ La base de datos ya tiene datos; el seed no se ejecutó para no borrarlos.\n" +
        (PRODUCCION
          ? "  En producción usa `npm run prod:usuario` para gestionar usuarios."
          : "  Para borrar todo y recrear los datos demo usa: npm run db:reseed"),
    );
    process.exit(1);
  }
  cargando = true;
  console.log("→ Limpiando datos…");
  await prisma.progresoEstudiante.deleteMany();
  await prisma.itemContenido.deleteMany();
  await prisma.leccion.deleteMany();
  await prisma.modulo.deleteMany();
  await prisma.usuario.deleteMany();

  // ---------- Usuarios ----------
  if (PRODUCCION) {
    const correo = process.env.DOCENTE_CORREO?.trim().toLowerCase();
    const nombre = process.env.DOCENTE_NOMBRE?.trim();
    const password = process.env.DOCENTE_PASSWORD ?? "";
    if (!correo || !nombre || (password || !CON_GOOGLE ? password.length < 10 : false)) {
      console.error("✗ Faltan DOCENTE_CORREO, DOCENTE_NOMBRE o DOCENTE_PASSWORD (mínimo 10 caracteres; opcional si se ingresa con Google)");
      process.exit(1);
    }
    // El docente responsable es además administrador (crea cursos y asigna personas).
    await prisma.usuario.create({ data: { nombre, correo, rol: "ADMIN", passwordHash: password ? await bcrypt.hash(password, 12) : null } });
  }
  const passwordHash = PRODUCCION ? "" : await bcrypt.hash(PASSWORD_DEMO, 10);
  const demo = PRODUCCION
    ? []
    : await Promise.all([
        prisma.usuario.create({ data: { nombre: "Docente Demo GCH", correo: "docente@ucn.cl", rol: "DOCENTE", passwordHash } }),
        prisma.usuario.create({ data: { nombre: "Valentina Rojas Fuentes", correo: "valentina.rojas@alumnos.ucn.cl", passwordHash } }),
        prisma.usuario.create({ data: { nombre: "Estudiante Ejemplo", correo: "ejemplo.estudiante@alumnos.ucn.cl", passwordHash } }),
        prisma.usuario.create({ data: { nombre: "Administración LMS", correo: "admin@ucn.cl", rol: "ADMIN", passwordHash } }),
      ]);

  // ---------- Cursos e inscripciones (todos los usuarios iniciales quedan en GCH) ----------
  await asegurarCursos(prisma);
  const gchId = await cursoGCH(prisma);
  await asegurarIntroGCH(prisma);
  for (const u of await prisma.usuario.findMany()) {
    await prisma.inscripcion.create({ data: { usuarioId: u.id, cursoId: gchId, rol: u.rol === "ESTUDIANTE" ? "ESTUDIANTE" : "DOCENTE" } });
  }

  // ---------- Módulos (LMS_Modulos.csv; el ID de SharePoint = posición de la fila) ----------
  const modulosCsv = leerCsv("LMS_Modulos.csv");
  const moduloPorSpId = new Map<number, number>();
  for (const [idx, m] of modulosCsv.entries()) {
    // Las filas sin título ([COMPLETAR_...]) se omiten: esos módulos vienen de prisma/modulos/.
    if (!valor(m.Title)) continue;
    const creado = await prisma.modulo.create({
      data: {
        cursoId: gchId,
        codigo: m.CodigoModulo,
        title: m.Title,
        descripcion: valor(m.Descripcion),
        orden: Number(m.Orden) || idx + 1,
        estado: (m.Estado === "Publicado" ? "Publicado" : "Borrador") as EstadoModulo,
        bloqueoSecuencial: true,
        leccionesReqDesafio: 3,
      },
    });
    moduloPorSpId.set(idx + 1, creado.id);
  }

  // ---------- Lecciones ----------
  const leccionesCsv = leerCsv("LMS_Lecciones.csv");
  const leccionPorSpId = new Map<number, { id: number; moduloId: number }>();
  for (const [idx, l] of leccionesCsv.entries()) {
    const moduloId = moduloPorSpId.get(Number(l.ModuloID))!;
    const creada = await prisma.leccion.create({
      data: { moduloId, subgrupo: l.Subgrupo, title: l.Title, objetivo: valor(l.ObjetivoLeccion), orden: Number(l.Orden) },
    });
    leccionPorSpId.set(idx + 1, { id: creada.id, moduloId });
  }

  // ---------- Píldoras ----------
  const itemsCsv = leerCsv("LMS_ItemsContenido.csv");
  const itemPorSpId = new Map<number, { id: number; leccionId: number; moduloId: number }>();
  const itemPorPrefijo = new Map<string, number>();
  for (const [idx, it] of itemsCsv.entries()) {
    const leccion = leccionPorSpId.get(Number(it.LeccionID))!;
    const tipo = it.TipoContenido as TipoContenido;
    const extra = CONTENIDO[prefijo(it.Title)] ?? {};
    const creado = await prisma.itemContenido.create({
      data: {
        moduloId: leccion.moduloId,
        leccionId: leccion.id,
        title: it.Title,
        tipoContenido: tipo,
        orden: Number(it.Orden),
        duracionMin: Number(it.DuracionMin) || 0,
        urlVideo: tipo === "Video" ? valor(it.UrlVideo) ?? VIDEO_DEMO : null,
        contenidoHtml: valor(it.ContenidoHTML) ?? extra.html ?? null,
        datosJson: tipo === "ActividadHTML" ? (extra.quiz ?? []) : undefined,
      },
    });
    itemPorSpId.set(idx + 1, { id: creado.id, leccionId: leccion.id, moduloId: leccion.moduloId });
    itemPorPrefijo.set(prefijo(it.Title), creado.id);
  }

  // ---------- Módulos 1 a 4 (prisma/modulos/): MÓD 1, 3 y 4 completos + desafío final del MÓD 2 ----------
  console.log("→ Cargando módulos del curso…");
  await cargarModulos(prisma, { estadoNuevo: PRODUCCION && !PUBLICADO ? "Borrador" : "Publicado" });
  await asegurarSemanasGCH(prisma, gchId);

  // ---------- Progreso de prueba (sólo local) ----------
  if (!PRODUCCION) {
    // a) Registros reales exportados (LMS_ProgresoEstudiante.csv)
    const [, valentina] = demo;
    const usuarios = new Map(demo.map((u) => [u.correo, u]));
    for (const p of leerCsv("LMS_ProgresoEstudiante.csv")) {
      const usuario = usuarios.get(p.CorreoEstudiante.toLowerCase());
      const item = itemPorSpId.get(Number(p.ItemID));
      if (!usuario || !item) continue;
      await prisma.progresoEstudiante.create({
        data: {
          usuarioId: usuario.id,
          correoEstudiante: usuario.correo,
          moduloId: item.moduloId,
          leccionId: item.leccionId,
          itemId: item.id,
          completado: p.Completado.toUpperCase() === "TRUE",
          puntajeActividad: valor(p.PuntajeActividad) ? Number(p.PuntajeActividad) : null,
          intentos: 1,
          fechaCompletado: new Date(p.FechaCompletado.replace(" ", "T")),
        },
      });
    }

    // b) Segunda estudiante: Lección 1 completa (quiz 2/3 = 67%) y 1 píldora hoy
    const plan: [string, Date, number | null][] = [
      ["1.1", haceDias(2, 18, 5), null],
      ["1.2", haceDias(2, 18, 20), null],
      ["1.3", haceDias(2, 18, 40), null],
      ["1.4", haceDias(1, 21, 15), 67],
      ["2.1", haceDias(0, 9, 30), null],
    ];
    for (const [pref, fecha, nota] of plan) {
      const itemId = itemPorPrefijo.get(pref)!;
      const item = [...itemPorSpId.values()].find((i) => i.id === itemId)!;
      await prisma.progresoEstudiante.create({
        data: {
          usuarioId: valentina.id,
          correoEstudiante: valentina.correo,
          moduloId: item.moduloId,
          leccionId: item.leccionId,
          itemId,
          completado: true,
          puntajeActividad: nota,
          intentos: nota === null ? 0 : 1,
          fechaCompletado: fecha,
        },
      });
    }

  }

  const resumen = {
    modulos: await prisma.modulo.count(),
    lecciones: await prisma.leccion.count(),
    items: await prisma.itemContenido.count(),
    progresos: await prisma.progresoEstudiante.count(),
    usuarios: await prisma.usuario.count(),
  };
  console.log("✓ Seed completado", resumen);
  if (PRODUCCION) {
    console.log(`  Docente creado: ${process.env.DOCENTE_CORREO}. Estudiantes: crea cuentas con npm run prod:usuario o usa Microsoft 365.`);
  } else {
    console.log(`  Contraseña de todos los usuarios demo: ${PASSWORD_DEMO}`);
    console.log("  admin@ucn.cl (ADMIN) · docente@ucn.cl (DOCENTE) · valentina.rojas@alumnos.ucn.cl · ejemplo.estudiante@alumnos.ucn.cl");
  }
}

main()
  .catch(async (e) => {
    console.error(e);
    // La base partió vacía: se borra lo cargado a medias para poder intentarlo de nuevo.
    if (SI_VACIA && cargando) {
      await prisma.modulo.deleteMany().catch(() => {});
      await prisma.usuario.deleteMany().catch(() => {});
    }
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
