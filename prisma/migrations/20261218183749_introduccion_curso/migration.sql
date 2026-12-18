-- Introducción de cada curso: video de bienvenida, mensaje, aprendizajes y capítulos,
-- más el registro de qué estudiantes la abrieron y cuánto del video vieron.

-- AlterTable
ALTER TABLE "cursos" ADD COLUMN     "intro_aprendizajes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "intro_capitulos" JSONB,
ADD COLUMN     "intro_duracion_seg" INTEGER,
ADD COLUMN     "intro_mensaje_html" TEXT,
ADD COLUMN     "intro_obligatoria" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "intro_portada_url" TEXT,
ADD COLUMN     "intro_titulo" TEXT,
ADD COLUMN     "intro_video_url" TEXT;

-- CreateTable
CREATE TABLE "intro_vistas" (
    "id" SERIAL NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "curso_id" INTEGER NOT NULL,
    "avance_video" INTEGER NOT NULL DEFAULT 0,
    "video_completo" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "intro_vistas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "intro_vistas_curso_id_idx" ON "intro_vistas"("curso_id");

-- CreateIndex
CREATE UNIQUE INDEX "intro_vistas_usuario_id_curso_id_key" ON "intro_vistas"("usuario_id", "curso_id");

-- AddForeignKey
ALTER TABLE "intro_vistas" ADD CONSTRAINT "intro_vistas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "intro_vistas" ADD CONSTRAINT "intro_vistas_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "cursos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Introducción inicial del curso GCH (sin video: el docente lo agrega desde Panel Docente → Introducción).
UPDATE "cursos" SET
  "intro_titulo" = 'Bienvenida a Gestión de Capital Humano',
  "intro_aprendizajes" = ARRAY['Explicar el rol de la Gestión de Capital Humano y su aporte a la estrategia de la organización.',
    'Reconocer las áreas funcionales y los subsistemas de administración de personas.',
    'Evaluar la motivación y el clima de una organización con herramientas de diagnóstico.',
    'Priorizar problemas con la matriz de Vester y el árbol de problemas.',
    'Diseñar un plan de gestión del cambio usando el campo de fuerzas de Lewin.',
    'Construir un descriptor de cargo basado en competencias.']::TEXT[],
  "intro_mensaje_html" = $intro$<p>Te damos la bienvenida a <strong>Gestión de Capital Humano</strong>. Durante el semestre vas a mirar una organización real con ojos de ingeniero: diagnosticar cómo funciona, entender a las personas que la mueven y proponer un cambio que se pueda llevar a la práctica.</p>
<p>El curso avanza <strong>semana a semana</strong>. Cada lección combina una cápsula de video, lecturas breves, una actividad interactiva y un mini quiz. Al cierre de cada módulo te espera un <strong>desafío en cascada</strong> y un hito del trabajo aplicado en equipo.</p>
<blockquote>Puedes usar inteligencia artificial como apoyo, siempre que expliques cómo la usaste y qué aportó a tu trabajo.</blockquote>
<p>Si algo no se entiende, pregunta pronto: estamos para acompañarte. ¡Que sea un gran semestre!</p>$intro$
WHERE "slug" = 'gestion-capital-humano' AND "intro_mensaje_html" IS NULL AND "intro_video_url" IS NULL;
