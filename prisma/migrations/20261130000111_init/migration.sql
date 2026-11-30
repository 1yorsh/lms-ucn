-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('ESTUDIANTE', 'DOCENTE');

-- CreateEnum
CREATE TYPE "EstadoModulo" AS ENUM ('Borrador', 'Publicado');

-- CreateEnum
CREATE TYPE "TipoContenido" AS ENUM ('Video', 'Lectura', 'ActividadHTML');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "password_hash" TEXT,
    "rol" "Rol" NOT NULL DEFAULT 'ESTUDIANTE',
    "avatar_url" TEXT,
    "ultimo_acceso" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "modulos" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "descripcion" TEXT,
    "orden" INTEGER NOT NULL,
    "estado" "EstadoModulo" NOT NULL DEFAULT 'Borrador',
    "bloqueo_secuencial" BOOLEAN NOT NULL DEFAULT true,
    "lecciones_req_desafio" INTEGER NOT NULL DEFAULT 3,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "modulos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lecciones" (
    "id" SERIAL NOT NULL,
    "modulo_id" INTEGER NOT NULL,
    "subgrupo" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "objetivo" TEXT,
    "orden" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lecciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "items_contenido" (
    "id" SERIAL NOT NULL,
    "modulo_id" INTEGER NOT NULL,
    "leccion_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "tipo_contenido" "TipoContenido" NOT NULL,
    "duracion_min" INTEGER NOT NULL DEFAULT 0,
    "orden" INTEGER NOT NULL,
    "url_video" TEXT,
    "contenido_html" TEXT,
    "datos_json" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "items_contenido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "progreso_estudiante" (
    "id" SERIAL NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "correo_estudiante" TEXT NOT NULL,
    "modulo_id" INTEGER NOT NULL,
    "leccion_id" INTEGER NOT NULL,
    "item_id" INTEGER NOT NULL,
    "completado" BOOLEAN NOT NULL DEFAULT false,
    "puntaje_actividad" DOUBLE PRECISION,
    "intentos" INTEGER NOT NULL DEFAULT 0,
    "fecha_completado" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "progreso_estudiante_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_correo_key" ON "usuarios"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "modulos_codigo_key" ON "modulos"("codigo");

-- CreateIndex
CREATE INDEX "modulos_estado_orden_idx" ON "modulos"("estado", "orden");

-- CreateIndex
CREATE INDEX "lecciones_modulo_id_orden_idx" ON "lecciones"("modulo_id", "orden");

-- CreateIndex
CREATE INDEX "items_contenido_leccion_id_orden_idx" ON "items_contenido"("leccion_id", "orden");

-- CreateIndex
CREATE INDEX "items_contenido_modulo_id_idx" ON "items_contenido"("modulo_id");

-- CreateIndex
CREATE INDEX "progreso_estudiante_modulo_id_idx" ON "progreso_estudiante"("modulo_id");

-- CreateIndex
CREATE INDEX "progreso_estudiante_usuario_id_fecha_completado_idx" ON "progreso_estudiante"("usuario_id", "fecha_completado");

-- CreateIndex
CREATE UNIQUE INDEX "progreso_correo_item_unique" ON "progreso_estudiante"("correo_estudiante", "item_id");

-- CreateIndex
CREATE UNIQUE INDEX "progreso_usuario_item_unique" ON "progreso_estudiante"("usuario_id", "item_id");

-- AddForeignKey
ALTER TABLE "lecciones" ADD CONSTRAINT "lecciones_modulo_id_fkey" FOREIGN KEY ("modulo_id") REFERENCES "modulos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "items_contenido" ADD CONSTRAINT "items_contenido_modulo_id_fkey" FOREIGN KEY ("modulo_id") REFERENCES "modulos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "items_contenido" ADD CONSTRAINT "items_contenido_leccion_id_fkey" FOREIGN KEY ("leccion_id") REFERENCES "lecciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progreso_estudiante" ADD CONSTRAINT "progreso_estudiante_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progreso_estudiante" ADD CONSTRAINT "progreso_estudiante_modulo_id_fkey" FOREIGN KEY ("modulo_id") REFERENCES "modulos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progreso_estudiante" ADD CONSTRAINT "progreso_estudiante_leccion_id_fkey" FOREIGN KEY ("leccion_id") REFERENCES "lecciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progreso_estudiante" ADD CONSTRAINT "progreso_estudiante_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "items_contenido"("id") ON DELETE CASCADE ON UPDATE CASCADE;
