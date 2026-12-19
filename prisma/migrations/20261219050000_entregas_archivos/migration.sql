-- CreateEnum
CREATE TYPE "EstadoEntrega" AS ENUM ('Enviada', 'Corregida', 'Reenvio');

-- AlterTable
ALTER TABLE "items_contenido" ADD COLUMN     "adjuntos_json" JSONB,
ADD COLUMN     "fecha_limite" TIMESTAMP(3),
ADD COLUMN     "pide_entrega" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "rubrica_json" JSONB;

-- CreateTable
CREATE TABLE "entregas" (
    "id" SERIAL NOT NULL,
    "item_id" INTEGER NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "estado" "EstadoEntrega" NOT NULL DEFAULT 'Enviada',
    "archivo_url" TEXT NOT NULL,
    "archivo_nombre" TEXT NOT NULL,
    "archivo_bytes" INTEGER NOT NULL,
    "archivo_tipo" TEXT,
    "equipo" TEXT,
    "comentario_estudiante" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "enviada_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rubrica_json" JSONB,
    "nota" DOUBLE PRECISION,
    "comentario_docente" TEXT,
    "corregida_at" TIMESTAMP(3),
    "corrector_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "entregas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "entregas_item_id_estado_idx" ON "entregas"("item_id", "estado");

-- CreateIndex
CREATE UNIQUE INDEX "entregas_usuario_id_item_id_key" ON "entregas"("usuario_id", "item_id");

-- AddForeignKey
ALTER TABLE "entregas" ADD CONSTRAINT "entregas_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "items_contenido"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entregas" ADD CONSTRAINT "entregas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entregas" ADD CONSTRAINT "entregas_corrector_id_fkey" FOREIGN KEY ("corrector_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Los 4 hitos del trabajo aplicado (curso GCH) pasan a pedir entrega de archivo, con su rúbrica.
-- Sólo toca píldoras de lectura cuyo título dice "Hito N del trabajo aplicado" y que aún no tienen rúbrica.
UPDATE "items_contenido" SET "pide_entrega" = true, "rubrica_json" = '[{"criterio": "Organización pertinente", "descripcion": "Tiene entre 6 y 30 personas y el equipo cuenta con un contacto comprometido.", "puntos": 25}, {"criterio": "Uso de conceptos", "descripcion": "Usan con precisión capital humano, procesos y los roles de Ulrich.", "puntos": 25}, {"criterio": "Evidencia", "descripcion": "Cada síntoma viene de una fuente identificable (conversación, observación o documento).", "puntos": 25}, {"criterio": "Uso de IA declarado", "descripcion": "Indican qué herramienta usaron, para qué, qué prompt y qué corrigieron o descartaron de su respuesta.", "puntos": 25}]'::jsonb
WHERE "tipo_contenido" = 'Lectura' AND "title" ILIKE '%Hito 1 del trabajo aplicado%' AND "rubrica_json" IS NULL;
UPDATE "items_contenido" SET "pide_entrega" = true, "rubrica_json" = '[{"criterio": "Levantamiento", "descripcion": "Usaron al menos dos herramientas y escucharon a distintos niveles de la organización.", "puntos": 25}, {"criterio": "Matriz de Vester", "descripcion": "Los problemas están bien redactados y los cuadrantes están correctamente interpretados.", "puntos": 25}, {"criterio": "Árbol", "descripcion": "El problema central es coherente con Vester y causas y efectos están bien ubicados.", "puntos": 25}, {"criterio": "Uso de IA declarado", "descripcion": "Indican qué herramienta usaron, para qué, qué prompt y qué corrigieron o descartaron de su respuesta.", "puntos": 25}]'::jsonb
WHERE "tipo_contenido" = 'Lectura' AND "title" ILIKE '%Hito 2 del trabajo aplicado%' AND "rubrica_json" IS NULL;
UPDATE "items_contenido" SET "pide_entrega" = true, "rubrica_json" = '[{"criterio": "Coherencia", "descripcion": "El cambio propuesto nace del árbol de objetivos del Hito 2.", "puntos": 25}, {"criterio": "Campo de fuerzas", "descripcion": "Las fuerzas están respaldadas por evidencia y las acciones atacan las restrictivas.", "puntos": 25}, {"criterio": "Plan de cambio", "descripcion": "Cada fase tiene responsables, plazos e indicadores realistas para la organización.", "puntos": 25}, {"criterio": "Uso de IA declarado", "descripcion": "Indican qué herramienta usaron, para qué, qué prompt y qué corrigieron o descartaron de su respuesta.", "puntos": 25}]'::jsonb
WHERE "tipo_contenido" = 'Lectura' AND "title" ILIKE '%Hito 3 del trabajo aplicado%' AND "rubrica_json" IS NULL;
UPDATE "items_contenido" SET "pide_entrega" = true, "rubrica_json" = '[{"criterio": "Descriptor", "descripcion": "Funciones bien redactadas, requisitos verificables y competencias con nivel.", "puntos": 25}, {"criterio": "Integración", "descripcion": "El informe conecta diagnóstico, cambio y cargo en una misma historia.", "puntos": 25}, {"criterio": "Aporte a la organización", "descripcion": "Las recomendaciones son concretas, priorizadas y realistas para su tamaño.", "puntos": 25}, {"criterio": "Uso de IA declarado", "descripcion": "Indican qué herramienta usaron, para qué, qué prompt y qué corrigieron o descartaron de su respuesta.", "puntos": 25}]'::jsonb
WHERE "tipo_contenido" = 'Lectura' AND "title" ILIKE '%Hito 4 del trabajo aplicado%' AND "rubrica_json" IS NULL;
