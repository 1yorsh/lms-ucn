-- CreateTable
CREATE TABLE "intentos_login" (
    "correo" TEXT NOT NULL,
    "fallos" INTEGER NOT NULL DEFAULT 0,
    "bloqueado_hasta" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "intentos_login_pkey" PRIMARY KEY ("correo")
);
