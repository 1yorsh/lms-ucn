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
  /** Aviso cuando el panel cambió después de grabar el video. */
  nota?: string;
}

const t = (numero: number, d: Omit<Tutorial, "numero" | "portada" | "video">): Tutorial => ({
  numero,
  portada: `/videos/tutoriales/${d.slug}.jpg`,
  video: `/videos/tutoriales/${d.slug}.mp4`,
  ...d,
});

export const TUTORIALES: Tutorial[] = [
  t(1, { slug: "recorrido", titulo: "Recorrido por el Panel Docente", resumen: "Conoce dónde está cada cosa antes de empezar a crear.", duracion: "1:02", grupo: "inicio", tab: "seguimiento", accion: "Abrir mi panel", pasos: ["Entra a Mis cursos y presiona Panel docente en tu curso.", "Recorre las pestañas del panel.", "Presiona Vista Alumno para ver el curso como tus estudiantes."], nota: "El video muestra cuatro pestañas. Hoy el panel tiene dos más: Entregas, para corregir los hitos, y Preguntas, para responder a tus estudiantes." }),
  t(2, { slug: "crear-modulo", titulo: "Crear un módulo", resumen: "Título, descripción, estado y reglas de avance del módulo.", duracion: "1:22", grupo: "crear", tab: "constructor", accion: "Abrir el Constructor", pasos: ["En la columna Módulos, presiona Nuevo.", "Escribe el título y una descripción breve.", "Deja el estado en Borrador mientras lo preparas.", "Define el bloqueo secuencial y las lecciones requeridas para el desafío.", "Presiona Guardar Módulo.", "Cuando esté listo, cámbialo a Publicado y presiona Actualizar Módulo."] }),
  t(3, { slug: "lecciones-y-pildoras", titulo: "Agregar lecciones y píldoras", resumen: "Suma videos, lecturas, quizzes y actividades a un módulo.", duracion: "1:54", grupo: "crear", tab: "constructor", accion: "Abrir el Constructor", pasos: ["Elige el módulo en la primera columna.", "En Lecciones, presiona Nueva, escribe la unidad y el título, y presiona Guardar Lección.", "Presiona Nueva Píldora y elige el tipo: video, lectura o actividad.", "Para un video, pega el enlace de YouTube, Vimeo o mp4 e indica la duración.", "Para una lectura, escribe el texto en el editor.", "Para un quiz, elige Actividad, presiona Agregar pregunta y marca la respuesta correcta.", "Presiona Guardar Píldora y revisa el resultado con Vista Alumno."] }),
  t(4, { slug: "introduccion-del-curso", titulo: "Configurar la introducción del curso", resumen: "Prepara la portada y el video de bienvenida del curso.", duracion: "1:04", grupo: "crear", tab: "introduccion", accion: "Abrir Introducción", pasos: ["Abre la pestaña Introducción.", "Escribe el título y pega el enlace del video de bienvenida.", "Agrega los capítulos: el minuto y el nombre de cada parte.", "Completa lo que aprenderá el estudiante y el mensaje de bienvenida.", "Decide si se muestra la primera vez que el estudiante entra al curso.", "Presiona Guardar introducción y revísala con Ver como estudiante."] }),
  t(5, { slug: "inscribir-estudiantes", titulo: "Inscribir estudiantes", resumen: "Agrega a tu curso una lista completa de correos de una vez.", duracion: "0:59", grupo: "acompanar", tab: "estudiantes", accion: "Abrir Estudiantes", pasos: ["Abre la pestaña Estudiantes.", "Escribe los correos, uno por línea, o pega una columna desde Excel.", "Si alguien no tiene cuenta, escribe una contraseña inicial.", "Presiona Inscribir.", "Para sacar a alguien del curso, presiona Quitar. Su avance no se borra."] }),
  t(6, { slug: "seguimiento", titulo: "Seguimiento de los alumnos", resumen: "Revisa el avance y detecta a quienes se están quedando atrás.", duracion: "0:50", grupo: "acompanar", tab: "seguimiento", accion: "Abrir Seguimiento", pasos: ["Abre la pestaña Seguimiento Alumnos y elige el módulo.", "Revisa las tarjetas: estudiantes activos, avance, quizzes y alerta de rezago.", "Busca a un estudiante por su correo.", "Elígelo para ver su avance por lección y sus notas."] }),
];

export const GRUPOS = [
  { id: "crear", titulo: "Crea tu curso", ayuda: "Del módulo vacío al curso listo para publicar." },
  { id: "acompanar", titulo: "Acompaña a tus estudiantes", ayuda: "Inscríbelos y sigue su avance cada semana." },
] as const;

export const hrefTutorial = (slug: string) => `/docente/desarrollo/${slug}`;
