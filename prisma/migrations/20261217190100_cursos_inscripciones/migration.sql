-- =============================================================
--  Cursos e inscripciones (jerarquía ADMIN > DOCENTE > ESTUDIANTE)
--  Conserva todos los datos: los módulos actuales pasan al curso GCH y
--  los usuarios existentes quedan inscritos en él con su rol actual.
-- =============================================================

-- CreateEnum
CREATE TYPE "RolCurso" AS ENUM ('DOCENTE', 'ESTUDIANTE');

-- CreateEnum
CREATE TYPE "EstadoCurso" AS ENUM ('Borrador', 'Proximamente', 'Abierto');

-- CreateTable
CREATE TABLE "cursos" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "semestre" INTEGER NOT NULL DEFAULT 1,
    "tipo" TEXT NOT NULL DEFAULT 'Obligatorio',
    "tema" TEXT NOT NULL DEFAULT 'gch',
    "habilidades" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "estado" "EstadoCurso" NOT NULL DEFAULT 'Borrador',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cursos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inscripciones" (
    "id" SERIAL NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "curso_id" INTEGER NOT NULL,
    "rol" "RolCurso" NOT NULL DEFAULT 'ESTUDIANTE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inscripciones_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cursos_slug_key" ON "cursos"("slug");
CREATE INDEX "cursos_estado_semestre_idx" ON "cursos"("estado", "semestre");
CREATE INDEX "inscripciones_curso_id_rol_idx" ON "inscripciones"("curso_id", "rol");
CREATE UNIQUE INDEX "inscripciones_usuario_id_curso_id_key" ON "inscripciones"("usuario_id", "curso_id");

-- AddForeignKey
ALTER TABLE "inscripciones" ADD CONSTRAINT "inscripciones_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "inscripciones" ADD CONSTRAINT "inscripciones_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "cursos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Datos: los 4 cursos que antes estaban fijos en src/lib/catalogo.ts
INSERT INTO "cursos" ("slug", "titulo", "descripcion", "semestre", "tipo", "tema", "habilidades", "estado", "updated_at") VALUES
  ('gestion-capital-humano', 'Gestión de Capital Humano',
   'Diagnóstico organizacional, motivación, clima, gestión del cambio y descriptores de cargo aplicados a una organización real.',
   8, 'Obligatorio', 'gch', ARRAY['Diagnóstico organizacional', 'Gestión del cambio', 'Descriptor de cargo'], 'Abierto', CURRENT_TIMESTAMP),
  ('organizacion-digital', 'Organización Digital',
   'Transformación digital de las organizaciones, procesos y modelos de negocio apoyados por tecnologías de información.',
   8, 'Obligatorio', 'digital', ARRAY['Transformación digital', 'Procesos', 'Modelos de negocio'], 'Proximamente', CURRENT_TIMESTAMP),
  ('coaching-liderazgo', 'Coaching y Liderazgo',
   'Herramientas de coaching, liderazgo de equipos multidisciplinarios y comunicación efectiva para la dirección.',
   9, 'Electivo profesional', 'coaching', ARRAY['Liderazgo', 'Coaching', 'Trabajo en equipo'], 'Proximamente', CURRENT_TIMESTAMP),
  ('sap', 'Gestión Empresarial con SAP',
   'Fundamentos del ERP SAP: integración de procesos de finanzas, logística, producción y personas en la empresa.',
   9, 'Electivo profesional', 'sap', ARRAY['ERP', 'Integración de procesos', 'SAP'], 'Proximamente', CURRENT_TIMESTAMP);

-- Módulos: todos los existentes pertenecen a GCH
DROP INDEX "modulos_codigo_key";
DROP INDEX "modulos_estado_orden_idx";
ALTER TABLE "modulos" ADD COLUMN "curso_id" INTEGER;
UPDATE "modulos" SET "curso_id" = (SELECT "id" FROM "cursos" WHERE "slug" = 'gestion-capital-humano');
ALTER TABLE "modulos" ALTER COLUMN "curso_id" SET NOT NULL;
CREATE INDEX "modulos_curso_id_estado_orden_idx" ON "modulos"("curso_id", "estado", "orden");
CREATE UNIQUE INDEX "modulos_curso_id_codigo_key" ON "modulos"("curso_id", "codigo");
ALTER TABLE "modulos" ADD CONSTRAINT "modulos_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "cursos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Inscripciones: cada usuario actual queda en GCH con su rol de hoy
INSERT INTO "inscripciones" ("usuario_id", "curso_id", "rol")
SELECT u."id", c."id", CASE WHEN u."rol" = 'DOCENTE' THEN 'DOCENTE'::"RolCurso" ELSE 'ESTUDIANTE'::"RolCurso" END
FROM "usuarios" u CROSS JOIN "cursos" c
WHERE c."slug" = 'gestion-capital-humano';

-- El docente responsable pasa a ser administrador (sigue como docente de GCH)
UPDATE "usuarios" SET "rol" = 'ADMIN' WHERE "correo" = 'jorge.vicencio@ucn.cl';
