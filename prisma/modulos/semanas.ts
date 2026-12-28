/**
 * Calendario de GCH 2027-1 según el modelo por ciclos (versión 0, 27 dic. 2026).
 * Es lo mismo que carga la migración 20261228000000_semanas_curso; aquí lo usa el seed local.
 * Sólo contiene lo que puede ver el estudiante: las respuestas de casos y simulaciones NO van aquí.
 */
import type { PrismaClient } from "@prisma/client";
import type { EventoSemana, TipoEvento } from "../../src/lib/semanas";

const e = (tipo: TipoEvento, fecha: string, titulo: string, detalle = ""): EventoSemana => ({ tipo, fecha: `2027-${fecha}`, titulo, detalle });

export interface SemanaDef {
  numero: number;
  inicio: string;
  ciclo: string | null;
  tema: string;
  tareas: string[];
  /** [código del módulo, comienzo del título de la lección] */
  lecciones: [string, string][];
  eventos: EventoSemana[];
}

const C1 = "Ciclo 1: Rol del gestor";
const C2 = "Ciclo 2: Análisis organizacional";
const C3 = "Ciclo 3: Subsistemas y cargos";
const C4 = "Ciclo 4: Clima y cambio";
const TA1 = "Trabajo aplicado 1: Rol del gestor y primer diagnóstico";
const TA2 = "Trabajo aplicado 2: Análisis del caso";
const TA3 = "Trabajo aplicado 3: Subsistemas, perfil de cargo y brechas";
const TA4 = "Trabajo aplicado 4: Plan de cambio centrado en las personas";
const SIN_ACTIVIDADES = "sin actividades del curso";

export const SEMANAS_GCH: SemanaDef[] = [
  {
    numero: 1, inicio: "2027-03-08", ciclo: C1, tema: "Conocer el curso y la plataforma",
    lecciones: [["MOD-01", "Lección 1:"], ["MOD-01", "Lección 2:"]],
    tareas: ["Lectura: Ulrich (1995), los roles de recursos humanos", "Formar equipo y anotar tus dudas", `Avanzar en el ${TA1}`],
    eventos: [e("clase", "03-09", "Primera clase", "Conoces el curso, las reglas, el uso de la IA y la plataforma. No requiere preparación.")],
  },
  {
    numero: 2, inicio: "2027-03-15", ciclo: C1, tema: "Propuesta de valor y visión moderna",
    lecciones: [["MOD-01", "Lección 3:"], ["MOD-01", "Lección 4:"]],
    tareas: ["Lectura: Ulrich (1995), propuesta de valor", "Anotar tus dudas para la clase", `Avanzar en el ${TA1}`],
    eventos: [
      e("clase", "03-16", "¿Qué rol necesita este caso?", "Dudas y retroalimentación de las lecciones 1 y 2 de Rol del gestor."),
      e("ayudantia", "03-16", "Mini caso: El jefe que hacía los cuatro roles"),
    ],
  },
  {
    numero: 3, inicio: "2027-03-22", ciclo: C1, tema: "Empieza el análisis: diagnóstico y modelos",
    lecciones: [["MOD-02", "Lección 1:"], ["MOD-02", "Lección 2:"]],
    tareas: ["Lectura: Rodríguez (2004), diagnóstico organizacional", "Anotar tus dudas para la clase", "Preparar el Bootcamp 1: revisar el caso y sus antecedentes"],
    eventos: [
      e("clase", "03-23", "¿Cómo influyen las personas en los resultados?", "Dudas y retroalimentación de las lecciones 3 y 4 de Rol del gestor."),
      e("ayudantia", "03-23", "Mini caso: El error que se repite"),
      e("feriado", "03-26", "Viernes Santo"),
      e("entrega", "03-29", TA1, "Se sube a la plataforma."),
    ],
  },
  {
    numero: 4, inicio: "2027-03-29", ciclo: C1, tema: "Cierre del ciclo 1",
    lecciones: [["MOD-01", "Desafío final"]],
    tareas: ["Preparar el Bootcamp 1: antecedentes, roles y herramientas", "Mejorar el Trabajo aplicado 1 con los comentarios"],
    eventos: [
      e("simulacion", "03-30", "Simulación 1: cinco áreas, cinco versiones", "Clase y ayudantía juntas (180 min). No lleva nota."),
      e("bootcamp", "04-03", "Bootcamp 1: casos ficticios", "De 8:00 a 14:00. Sin nota."),
    ],
  },
  {
    numero: 5, inicio: "2027-04-05", ciclo: C2, tema: "Matriz de Vester",
    lecciones: [["MOD-02", "Lección 3:"]],
    tareas: ["Lectura: Rodríguez (2004), análisis causal", "Anotar tus dudas para la clase", `Avanzar en el ${TA2}`, "Autoanálisis y revisión del Bootcamp 1, con un compromiso de mejora"],
    eventos: [
      e("clase", "04-06", "¿Cómo distingo un síntoma de una causa?", "Comentarios del Bootcamp 1 y dudas de las lecciones 1 y 2 de Análisis organizacional."),
      e("ayudantia", "04-06", "Mini caso: ¿Síntoma o causa?"),
    ],
  },
  { numero: 6, inicio: "2027-04-12", ciclo: null, tema: `Semana de evaluaciones: ${SIN_ACTIVIDADES}`, lecciones: [], tareas: [], eventos: [] },
  {
    numero: 7, inicio: "2027-04-19", ciclo: C2, tema: "Árbol de problemas con mirada en las personas",
    lecciones: [["MOD-02", "Lección 4:"]],
    tareas: ["Lectura: Rodríguez (2004), del problema al objetivo", "Anotar tus dudas para la clase", `Avanzar en el ${TA2}`, "Preparar el Bootcamp 2: repasar cómo separar hechos, síntomas y causas"],
    eventos: [
      e("clase", "04-20", "¿Cómo justifico un número en la matriz de Vester?", "Dudas y retroalimentación de la lección 3 de Análisis organizacional."),
      e("ayudantia", "04-20", "Mini caso: La matriz que hizo la IA"),
    ],
  },
  {
    numero: 8, inicio: "2027-04-26", ciclo: C2, tema: "Integrar el análisis",
    lecciones: [["MOD-02", "Desafío final"]],
    tareas: ["Preparar el Bootcamp 2: repasar Vester y árbol, y practicar preguntas"],
    eventos: [
      e("simulacion", "04-27", "Simulación 2: entrevistar a una jefatura que evade las preguntas", "Clase y ayudantía juntas (180 min). No lleva nota."),
      e("entrega", "04-30", TA2, "Se sube a la plataforma."),
      e("feriado", "05-01", "Día del Trabajador"),
    ],
  },
  {
    numero: 9, inicio: "2027-05-03", ciclo: C2, tema: "Semana Mechona y cierre del ciclo 2", lecciones: [], tareas: [],
    eventos: [e("bootcamp", "05-08", "Bootcamp 2: un caso creado desde la UCN", "De 8:00 a 14:00. Vale 10 %.")],
  },
  {
    numero: 10, inicio: "2027-05-10", ciclo: C3, tema: "Subsistemas: dónde se origina el problema",
    lecciones: [["MOD-04", "Lección 1:"], ["MOD-04", "Lección 2:"]],
    tareas: ["Lectura: Chiavenato (2011), funciones y subsistemas", "Anotar tus dudas para la clase", `Avanzar en el ${TA3}`, "Autoanálisis y revisión del Bootcamp 2, con un compromiso de mejora"],
    eventos: [
      e("clase", "05-11", "¿Cuál era el problema central del Bootcamp 2?", "Comentarios del Bootcamp 2."),
      e("ayudantia", "05-11", "Mini caso: Del árbol a los objetivos"),
    ],
  },
  {
    numero: 11, inicio: "2027-05-17", ciclo: C3, tema: "Perfil de cargo y brechas",
    lecciones: [["MOD-04", "Lección 3:"], ["MOD-04", "Lección 4:"]],
    tareas: ["Resolver por tu cuenta el mini caso Dos postulantes, una vacante (hasta el 31 de mayo)", `Subir a la plataforma el ${TA3} (hasta el 31 de mayo)`, "Lectura: Le Boterf (2001), competencias", "Preparar el Bootcamp 3: estudiar los antecedentes de tu cliente"],
    eventos: [
      e("clase", "05-18", "¿En qué subsistema se origina un problema?", "Dudas y retroalimentación de las lecciones 1 y 2 de Subsistemas."),
      e("ayudantia", "05-18", "Mini caso: ¿Qué subsistema falló?"),
      e("feriado", "05-21", "Glorias Navales"),
    ],
  },
  { numero: 12, inicio: "2027-05-24", ciclo: null, tema: `Semana de autocuidado: ${SIN_ACTIVIDADES}`, lecciones: [], tareas: [], eventos: [e("entrega", "05-31", TA3, "Último día para subirlo a la plataforma.")] },
  {
    numero: 13, inicio: "2027-05-31", ciclo: C3, tema: "Cierre del ciclo 3",
    lecciones: [["MOD-04", "Desafío final"]],
    tareas: ["Preparar el Bootcamp 3: antecedentes, roles y herramientas", "Mejorar el Trabajo aplicado 3 con los comentarios"],
    eventos: [
      e("simulacion", "06-01", "Simulación 3: primera reunión con un cliente", "Clase y ayudantía juntas (180 min). También se ven las dudas del caso Dos postulantes. No lleva nota."),
      e("bootcamp", "06-05", "Bootcamp 3: tres clientes reales", "De 8:00 a 14:00. Vale 30 %."),
    ],
  },
  {
    numero: 14, inicio: "2027-06-07", ciclo: C4, tema: "Motivación, clima y resistencia",
    lecciones: [["MOD-03", "Lección 1:"], ["MOD-03", "Lección 2:"]],
    tareas: ["Lectura: Robbins (2009), motivación, cultura y clima", "Anotar tus dudas para la clase", `Avanzar en el ${TA4}`, "Autoanálisis y revisión del Bootcamp 3, con un compromiso de mejora"],
    eventos: [
      e("clase", "06-08", "¿Qué propuesta respondió mejor a su cliente?", "Comentarios del Bootcamp 3."),
      e("ayudantia", "06-08", "Mini caso: ¿Cómo recibirían tu propuesta?"),
    ],
  },
  { numero: 15, inicio: "2027-06-14", ciclo: null, tema: `Semana de evaluaciones: ${SIN_ACTIVIDADES}`, lecciones: [], tareas: [], eventos: [e("feriado", "06-21", "Pueblos Indígenas")] },
  {
    numero: 16, inicio: "2027-06-21", ciclo: C4, tema: "Plan de cambio centrado en las personas",
    lecciones: [["MOD-03", "Lección 3:"], ["MOD-03", "Lección 4:"]],
    tareas: ["Lectura: Robbins (2009), cambio organizacional", "Preparar el Bootcamp 4: estudiar los antecedentes de la organización"],
    eventos: [
      e("clase", "06-22", "¿Por qué las personas se resisten a un cambio?", "Dudas y retroalimentación de las lecciones 1 y 2 de Motivación y cambio."),
      e("ayudantia", "06-22", "Mini caso: El bono que desmotivó"),
      e("entrega", "06-26", TA4, "Se sube a la plataforma."),
      e("feriado", "06-28", "San Pedro y San Pablo"),
    ],
  },
  {
    numero: 17, inicio: "2027-06-28", ciclo: C4, tema: "Cierre del ciclo 4 y del curso",
    lecciones: [["MOD-03", "Desafío final"]],
    tareas: ["Preparar el Bootcamp 4", "Mejorar el Trabajo aplicado 4 con los comentarios"],
    eventos: [
      e("simulacion", "06-29", "Simulación 4: comunicar una mala noticia", "Clase y ayudantía juntas (180 min). No lleva nota."),
      e("bootcamp", "07-03", "Bootcamp 4: una organización real", "De 8:00 a 14:00. Vale 40 %."),
    ],
  },
  { numero: 18, inicio: "2027-07-05", ciclo: null, tema: "Exámenes recuperativos y cierre de notas", lecciones: [], tareas: [], eventos: [] },
];

/**
 * Carga el calendario con sus lecciones enlazadas. En una base nueva la migración corre antes de que
 * existan las lecciones y deja las semanas sin ellas: en ese caso se cargan de nuevo.
 * Si alguna semana ya tiene lecciones, no toca nada (puede haberla editado el docente).
 */
export async function asegurarSemanasGCH(prisma: PrismaClient, cursoId: number) {
  if (await prisma.semanaCurso.count({ where: { cursoId, leccionIds: { isEmpty: false } } })) return;
  await prisma.semanaCurso.deleteMany({ where: { cursoId } });
  const lecciones = await prisma.leccion.findMany({ where: { modulo: { cursoId } }, select: { id: true, title: true, modulo: { select: { codigo: true } } } });
  await prisma.semanaCurso.createMany({
    data: SEMANAS_GCH.map(({ lecciones: refs, inicio, ...s }) => ({
      ...s,
      cursoId,
      inicio: new Date(`${inicio}T00:00:00Z`),
      leccionIds: refs.flatMap(([codigo, comienzo]) => lecciones.filter((l) => l.modulo.codigo === codigo && l.title.startsWith(comienzo)).map((l) => l.id)),
    })),
  });
}
