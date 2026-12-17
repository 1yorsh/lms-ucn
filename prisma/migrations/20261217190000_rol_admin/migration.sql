-- Rol global ADMIN (va en su propia migración: PostgreSQL no permite usar un valor
-- de enum nuevo dentro de la misma transacción en que se agrega).
ALTER TYPE "Rol" ADD VALUE IF NOT EXISTS 'ADMIN';
