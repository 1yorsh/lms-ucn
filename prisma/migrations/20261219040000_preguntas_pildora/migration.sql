-- Preguntas de los estudiantes bajo cada píldora y respuestas del docente (o de compañeros).

-- CreateTable
CREATE TABLE "preguntas_pildora" (
    "id" SERIAL NOT NULL,
    "curso_id" INTEGER NOT NULL,
    "item_id" INTEGER NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "respondida" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "preguntas_pildora_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "respuestas_pildora" (
    "id" SERIAL NOT NULL,
    "pregunta_id" INTEGER NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "es_docente" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "respuestas_pildora_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "preguntas_pildora_item_id_created_at_idx" ON "preguntas_pildora"("item_id", "created_at");

-- CreateIndex
CREATE INDEX "preguntas_pildora_curso_id_respondida_idx" ON "preguntas_pildora"("curso_id", "respondida");

-- CreateIndex
CREATE INDEX "respuestas_pildora_pregunta_id_created_at_idx" ON "respuestas_pildora"("pregunta_id", "created_at");

-- AddForeignKey
ALTER TABLE "preguntas_pildora" ADD CONSTRAINT "preguntas_pildora_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "cursos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preguntas_pildora" ADD CONSTRAINT "preguntas_pildora_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "items_contenido"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "preguntas_pildora" ADD CONSTRAINT "preguntas_pildora_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respuestas_pildora" ADD CONSTRAINT "respuestas_pildora_pregunta_id_fkey" FOREIGN KEY ("pregunta_id") REFERENCES "preguntas_pildora"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respuestas_pildora" ADD CONSTRAINT "respuestas_pildora_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

