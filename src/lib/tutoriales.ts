import type { TabDocente } from "@/components/docente/docente-header";

export interface Tutorial {
  numero: number;
  slug: string;
  titulo: string;
  resumen: string;
  duracion: string;
  portada: string;
  video: string;
  grupo: "inicio" | "crear" | "acompanar";
  /** Pestaña del Panel Docente donde se practica lo que enseña el video. */
  tab: TabDocente;
  accion: string;
  pasos: string[];
}

const t = (numero: number, d: Omit<Tutorial, "numero" | "portada" | "video">): Tutorial => ({
  numero,
  portada: `/videos/tutoriales/${numero}.jpg`,
  video: `/videos/tutoriales/demo-${numero}.webm`,
  ...d,
});

export const TUTORIALES: Tutorial[] = [
  t(1, { slug: "recorrido", titulo: "Recorrido por el Panel Docente", resumen: "Conoce dónde está cada cosa antes de empezar a crear.", duracion: "1:02", grupo: "inicio", tab: "seguimiento", accion: "Abrir mi panel", pasos: ["Entra a Mis cursos y presiona Panel docente en tu curso.", "Recorre las pestañas del panel.", "Presiona Vista Alumno para ver el curso como tus estudiantes."] }),
  t(2, { slug: "crear-modulo", titulo: "Crear un módulo", resumen: "Título, descripción, estado y reglas de avance del módulo.", duracion: "1:22", grupo: "crear", tab: "constructor", accion: "Abrir el Constructor", pasos: ["En la columna Módulos, presiona Nuevo.", "Escribe el título y una descripción breve.", "Deja el estado en Borrador mientras lo preparas.", "Define el bloqueo secuencial y las lecciones requeridas para el desafío.", "Presiona Guardar Módulo.", "Cuando esté listo, cámbialo a Publicado y presiona Actualizar Módulo."] }),
  t(3, { slug: "lecciones-y-pildoras", titulo: "Agregar lecciones y píldoras", resumen: "Suma videos, lecturas, quizzes y actividades a un módulo.", duracion: "1:54", grupo: "crear", tab: "constructor", accion: "Abrir el Constructor", pasos: [] }),
  t(4, { slug: "introduccion-del-curso", titulo: "Configurar la introducción del curso", resumen: "Prepara la portada y el video de bienvenida del curso.", duracion: "1:04", grupo: "crear", tab: "introduccion", accion: "Abrir Introducción", pasos: [] }),
  t(5, { slug: "inscribir-estudiantes", titulo: "Inscribir estudiantes", resumen: "Agrega a tu curso una lista completa de correos de una vez.", duracion: "0:59", grupo: "acompanar", tab: "estudiantes", accion: "Abrir Estudiantes", pasos: [] }),
  t(6, { slug: "seguimiento", titulo: "Seguimiento de los alumnos", resumen: "Revisa el avance y detecta a quienes se están quedando atrás.", duracion: "0:50", grupo: "acompanar", tab: "seguimiento", accion: "Abrir Seguimiento", pasos: [] }),
];

export const GRUPOS = [
  { id: "crear", titulo: "Crea tu curso", ayuda: "Del módulo vacío al curso listo para publicar." },
  { id: "acompanar", titulo: "Acompaña a tus estudiantes", ayuda: "Inscríbelos y sigue su avance cada semana." },
] as const;

/** VISTA PREVIA: avance de ejemplo. En la versión real se guardaría por docente en la base. */
export const VISTOS_EJEMPLO = [1];
export const hrefTutorial = (slug: string) => `/docente/desarrollo/${slug}`;
