/**
 * Seed: importa la estructura exportada de SharePoint (prisma/data/LMS_*.csv),
 * completa los marcadores con contenido de ejemplo (seed-data.ts) y crea
 * usuarios de prueba con progreso parcial.
 *
 *   npx prisma db seed      (idempotente: borra y vuelve a crear todo)
 */
import { PrismaClient, type TipoContenido, type EstadoModulo } from "@prisma/client";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CONTENIDO, MODULO_SIGUIENTE, VIDEO_DEMO } from "./seed-data";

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

async function main() {
  console.log("→ Limpiando datos…");
  await prisma.progresoEstudiante.deleteMany();
  await prisma.itemContenido.deleteMany();
  await prisma.leccion.deleteMany();
  await prisma.modulo.deleteMany();
  await prisma.usuario.deleteMany();

  // ---------- Usuarios ----------
  const passwordHash = await bcrypt.hash(PASSWORD_DEMO, 10);
  const [docente, valentina, ejemplo] = await Promise.all([
    prisma.usuario.create({ data: { nombre: "Docente Demo GCH", correo: "docente@ucn.cl", rol: "DOCENTE", passwordHash } }),
    prisma.usuario.create({ data: { nombre: "Valentina Rojas Fuentes", correo: "valentina.rojas@alumnos.ucn.cl", passwordHash } }),
    prisma.usuario.create({ data: { nombre: "Estudiante Ejemplo", correo: "ejemplo.estudiante@alumnos.ucn.cl", passwordHash } }),
  ]);

  // ---------- Módulos (LMS_Modulos.csv; el ID de SharePoint = posición de la fila) ----------
  const modulosCsv = leerCsv("LMS_Modulos.csv");
  const moduloPorSpId = new Map<number, number>();
  for (const [idx, m] of modulosCsv.entries()) {
    const esPlaceholder = !valor(m.Title);
    const creado = await prisma.modulo.create({
      data: {
        codigo: m.CodigoModulo,
        title: esPlaceholder ? MODULO_SIGUIENTE.title : m.Title,
        descripcion: valor(m.Descripcion) ?? (esPlaceholder ? MODULO_SIGUIENTE.descripcion : null),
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

  // ---------- MOD-03 (borrador): lección de ejemplo ----------
  const mod3 = await prisma.modulo.findFirst({ where: { estado: "Borrador" }, orderBy: { orden: "asc" } });
  if (mod3 && (await prisma.leccion.count({ where: { moduloId: mod3.id } })) === 0) {
    for (const [i, l] of MODULO_SIGUIENTE.lecciones.entries()) {
      const leccion = await prisma.leccion.create({
        data: { moduloId: mod3.id, subgrupo: l.subgrupo, title: l.title, objetivo: l.objetivo, orden: i + 1 },
      });
      for (const [j, it] of l.items.entries()) {
        await prisma.itemContenido.create({
          data: {
            moduloId: mod3.id,
            leccionId: leccion.id,
            title: it.title,
            tipoContenido: it.tipo,
            duracionMin: it.duracion,
            orden: j + 1,
            urlVideo: it.tipo === "Video" ? VIDEO_DEMO : null,
            contenidoHtml: CONTENIDO[`M3-${prefijo(it.title)}`]?.html ?? null,
          },
        });
      }
    }
  }

  // ---------- Progreso ----------
  // a) Registros reales exportados (LMS_ProgresoEstudiante.csv)
  const usuarios = new Map([valentina, ejemplo, docente].map((u) => [u.correo, u]));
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

  const resumen = {
    modulos: await prisma.modulo.count(),
    lecciones: await prisma.leccion.count(),
    items: await prisma.itemContenido.count(),
    progresos: await prisma.progresoEstudiante.count(),
    usuarios: await prisma.usuario.count(),
  };
  console.log("✓ Seed completado", resumen);
  console.log(`  Contraseña de todos los usuarios demo: ${PASSWORD_DEMO}`);
  console.log("  docente@ucn.cl (DOCENTE) · valentina.rojas@alumnos.ucn.cl · ejemplo.estudiante@alumnos.ucn.cl");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
