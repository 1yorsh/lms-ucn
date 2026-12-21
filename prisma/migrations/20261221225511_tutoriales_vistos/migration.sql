-- CreateTable
CREATE TABLE "tutoriales_vistos" (
    "usuario_id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "visto_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tutoriales_vistos_pkey" PRIMARY KEY ("usuario_id","slug")
);

-- AddForeignKey
ALTER TABLE "tutoriales_vistos" ADD CONSTRAINT "tutoriales_vistos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
