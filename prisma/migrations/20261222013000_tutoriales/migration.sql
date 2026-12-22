-- CreateTable
CREATE TABLE "tutoriales" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "resumen" TEXT NOT NULL DEFAULT '',
    "grupo" TEXT NOT NULL,
    "tab" TEXT NOT NULL,
    "video_url" TEXT NOT NULL,
    "portada_url" TEXT,
    "duracion_seg" INTEGER NOT NULL DEFAULT 0,
    "pasos" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "nota" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tutoriales_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tutoriales_slug_key" ON "tutoriales"("slug");


-- Los 6 tutoriales que antes vivían en src/lib/tutoriales.ts. Conservan su slug, así que no se pierde lo ya visto.
INSERT INTO "tutoriales" ("slug", "titulo", "resumen", "grupo", "tab", "video_url", "portada_url", "duracion_seg", "pasos", "nota", "orden", "updated_at") VALUES
  ('recorrido', 'Recorrido por el Panel Docente', 'Conoce dónde está cada cosa antes de empezar a crear.', 'inicio', 'seguimiento', '/videos/tutoriales/recorrido.mp4', '/videos/tutoriales/recorrido.jpg', 62, ARRAY['Entra a Mis cursos y presiona Panel docente en tu curso.', 'Recorre las pestañas del panel.', 'Presiona Vista Alumno para ver el curso como tus estudiantes.']::TEXT[], 'El video muestra cuatro pestañas. Hoy el panel tiene dos más: Entregas, para corregir los hitos, y Preguntas, para responder a tus estudiantes.', 1, CURRENT_TIMESTAMP),
  ('crear-modulo', 'Crear un módulo', 'Título, descripción, estado y reglas de avance del módulo.', 'crear', 'constructor', '/videos/tutoriales/crear-modulo.mp4', '/videos/tutoriales/crear-modulo.jpg', 82, ARRAY['En la columna Módulos, presiona Nuevo.', 'Escribe el título y una descripción breve.', 'Deja el estado en Borrador mientras lo preparas.', 'Define el bloqueo secuencial y las lecciones requeridas para el desafío.', 'Presiona Guardar Módulo.', 'Cuando esté listo, cámbialo a Publicado y presiona Actualizar Módulo.']::TEXT[], NULL, 1, CURRENT_TIMESTAMP),
  ('lecciones-y-pildoras', 'Agregar lecciones y píldoras', 'Suma videos, lecturas, quizzes y actividades a un módulo.', 'crear', 'constructor', '/videos/tutoriales/lecciones-y-pildoras.mp4', '/videos/tutoriales/lecciones-y-pildoras.jpg', 114, ARRAY['Elige el módulo en la primera columna.', 'En Lecciones, presiona Nueva, escribe la unidad y el título, y presiona Guardar Lección.', 'Presiona Nueva Píldora y elige el tipo: video, lectura o actividad.', 'Para un video, pega el enlace de YouTube, Vimeo o mp4 e indica la duración.', 'Para una lectura, escribe el texto en el editor.', 'Para un quiz, elige Actividad, presiona Agregar pregunta y marca la respuesta correcta.', 'Presiona Guardar Píldora y revisa el resultado con Vista Alumno.']::TEXT[], NULL, 2, CURRENT_TIMESTAMP),
  ('introduccion-del-curso', 'Configurar la introducción del curso', 'Prepara la portada y el video de bienvenida del curso.', 'crear', 'introduccion', '/videos/tutoriales/introduccion-del-curso.mp4', '/videos/tutoriales/introduccion-del-curso.jpg', 64, ARRAY['Abre la pestaña Introducción.', 'Escribe el título y pega el enlace del video de bienvenida.', 'Agrega los capítulos: el minuto y el nombre de cada parte.', 'Completa lo que aprenderá el estudiante y el mensaje de bienvenida.', 'Decide si se muestra la primera vez que el estudiante entra al curso.', 'Presiona Guardar introducción y revísala con Ver como estudiante.']::TEXT[], NULL, 3, CURRENT_TIMESTAMP),
  ('inscribir-estudiantes', 'Inscribir estudiantes', 'Agrega a tu curso una lista completa de correos de una vez.', 'acompanar', 'estudiantes', '/videos/tutoriales/inscribir-estudiantes.mp4', '/videos/tutoriales/inscribir-estudiantes.jpg', 59, ARRAY['Abre la pestaña Estudiantes.', 'Escribe los correos, uno por línea, o pega una columna desde Excel.', 'Si alguien no tiene cuenta, escribe una contraseña inicial.', 'Presiona Inscribir.', 'Para sacar a alguien del curso, presiona Quitar. Su avance no se borra.']::TEXT[], NULL, 1, CURRENT_TIMESTAMP),
  ('seguimiento', 'Seguimiento de los alumnos', 'Revisa el avance y detecta a quienes se están quedando atrás.', 'acompanar', 'seguimiento', '/videos/tutoriales/seguimiento.mp4', '/videos/tutoriales/seguimiento.jpg', 50, ARRAY['Abre la pestaña Seguimiento Alumnos y elige el módulo.', 'Revisa las tarjetas: estudiantes activos, avance, quizzes y alerta de rezago.', 'Busca a un estudiante por su correo.', 'Elígelo para ver su avance por lección y sus notas.']::TEXT[], NULL, 2, CURRENT_TIMESTAMP);
