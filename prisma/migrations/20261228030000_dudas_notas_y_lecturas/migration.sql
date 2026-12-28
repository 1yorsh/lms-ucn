-- CreateEnum
CREATE TYPE "TipoRegistro" AS ENUM ('Duda', 'Autoanalisis');

-- AlterTable
ALTER TABLE "entregas" ADD COLUMN     "integrantes" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "registros_semana" (
    "id" SERIAL NOT NULL,
    "semana_id" INTEGER NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "tipo" "TipoRegistro" NOT NULL,
    "datos" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "registros_semana_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "respuestas_quiz" (
    "id" SERIAL NOT NULL,
    "item_id" INTEGER NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "num" INTEGER NOT NULL,
    "opcion" TEXT NOT NULL,
    "correcta" BOOLEAN NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "respuestas_quiz_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "registros_semana_semana_id_usuario_id_tipo_key" ON "registros_semana"("semana_id", "usuario_id", "tipo");

-- CreateIndex
CREATE INDEX "respuestas_quiz_item_id_num_idx" ON "respuestas_quiz"("item_id", "num");

-- CreateIndex
CREATE UNIQUE INDEX "respuestas_quiz_usuario_id_item_id_num_key" ON "respuestas_quiz"("usuario_id", "item_id", "num");

-- AddForeignKey
ALTER TABLE "registros_semana" ADD CONSTRAINT "registros_semana_semana_id_fkey" FOREIGN KEY ("semana_id") REFERENCES "semanas_curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "registros_semana" ADD CONSTRAINT "registros_semana_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respuestas_quiz" ADD CONSTRAINT "respuestas_quiz_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "items_contenido"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respuestas_quiz" ADD CONSTRAINT "respuestas_quiz_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Curso GCH: guías de las 9 lecturas de la planificación, al final de sus lecturas complementarias.
UPDATE "items_contenido" SET "contenido_html" = "contenido_html" || '
<h3>📖 Lectura de la semana: Ulrich (1995), los roles de recursos humanos</h3>
<p>Fíjate en qué entrega cada rol a la organización, más que en las tareas que hace. El texto y las páginas los entrega el equipo docente.</p>
<p>Mientras lees, responde:</p>
<ul><li>¿Qué diferencia a un rol operativo de uno estratégico?</li><li>¿Qué rol está más débil en el caso Frutícola Valle del Elqui? ¿Qué dato lo muestra?</li></ul>
<p>Lo que no te quede claro, anótalo en «Tu semana» y llévalo a la clase.</p>'
WHERE "modulo_id" IN (SELECT m."id" FROM "modulos" m JOIN "cursos" c ON c."id" = m."curso_id" WHERE c."slug" IN ('gch','gestion-capital-humano') AND m."codigo" = 'MOD-01') AND "title" LIKE '%Lectura complementaria: Un día en la vida del gestor' AND "contenido_html" NOT LIKE '%Lectura de la semana:%';
UPDATE "items_contenido" SET "contenido_html" = "contenido_html" || '
<h3>📖 Lectura de la semana: Ulrich (1995), propuesta de valor</h3>
<p>Busca qué reciben de la gestión de personas los clientes, la organización y los trabajadores. El texto y las páginas los entrega el equipo docente.</p>
<p>Mientras lees, responde:</p>
<ul><li>¿Para quién crea valor el área de personas?</li><li>¿Qué dejaría de funcionar si esa área sólo hiciera trámites?</li></ul>
<p>Lo que no te quede claro, anótalo en «Tu semana» y llévalo a la clase.</p>'
WHERE "modulo_id" IN (SELECT m."id" FROM "modulos" m JOIN "cursos" c ON c."id" = m."curso_id" WHERE c."slug" IN ('gch','gestion-capital-humano') AND m."codigo" = 'MOD-01') AND "title" LIKE '%Lectura complementaria: Las cinco disciplinas de Senge' AND "contenido_html" NOT LIKE '%Lectura de la semana:%';
UPDATE "items_contenido" SET "contenido_html" = "contenido_html" || '
<h3>📖 Lectura de la semana: Rodríguez (2004), diagnóstico organizacional</h3>
<p>Lee pensando en qué hace que un diagnóstico sea confiable. El texto y las páginas los entrega el equipo docente.</p>
<p>Mientras lees, responde:</p>
<ul><li>¿Qué diferencia hay entre describir una organización y diagnosticarla?</li><li>¿Qué cambia cuando el diagnóstico lo hace alguien de adentro o alguien de afuera?</li></ul>
<p>Lo que no te quede claro, anótalo en «Tu semana» y llévalo a la clase.</p>'
WHERE "modulo_id" IN (SELECT m."id" FROM "modulos" m JOIN "cursos" c ON c."id" = m."curso_id" WHERE c."slug" IN ('gch','gestion-capital-humano') AND m."codigo" = 'MOD-02') AND "title" LIKE '%Lectura complementaria: Planificar el levantamiento de información' AND "contenido_html" NOT LIKE '%Lectura de la semana:%';
UPDATE "items_contenido" SET "contenido_html" = "contenido_html" || '
<h3>📖 Lectura de la semana: Rodríguez (2004), análisis causal</h3>
<p>Concéntrate en cómo se pasa de un síntoma visible a la causa que lo produce. El texto y las páginas los entrega el equipo docente.</p>
<p>Mientras lees, responde:</p>
<ul><li>¿Cómo distingues una causa de un síntoma?</li><li>En el caso Centro de Distribución Pacífico, ¿qué problema produce a otros?</li></ul>
<p>Lo que no te quede claro, anótalo en «Tu semana» y llévalo a la clase.</p>'
WHERE "modulo_id" IN (SELECT m."id" FROM "modulos" m JOIN "cursos" c ON c."id" = m."curso_id" WHERE c."slug" IN ('gch','gestion-capital-humano') AND m."codigo" = 'MOD-02') AND "title" LIKE '%Lectura complementaria: Errores frecuentes al construir la Matriz de Vester' AND "contenido_html" NOT LIKE '%Lectura de la semana:%';
UPDATE "items_contenido" SET "contenido_html" = "contenido_html" || '
<h3>📖 Lectura de la semana: Rodríguez (2004), del problema al objetivo</h3>
<p>Observa cómo un problema bien planteado orienta la solución. El texto y las páginas los entrega el equipo docente.</p>
<p>Mientras lees, responde:</p>
<ul><li>¿Qué le falta a un objetivo que sólo dice «mejorar la comunicación»?</li><li>¿Qué objetivo se desprende del problema central que elegiste?</li></ul>
<p>Lo que no te quede claro, anótalo en «Tu semana» y llévalo a la clase.</p>'
WHERE "modulo_id" IN (SELECT m."id" FROM "modulos" m JOIN "cursos" c ON c."id" = m."curso_id" WHERE c."slug" IN ('gch','gestion-capital-humano') AND m."codigo" = 'MOD-02') AND "title" LIKE '%Lectura complementaria: Del árbol de problemas al de objetivos' AND "contenido_html" NOT LIKE '%Lectura de la semana:%';
UPDATE "items_contenido" SET "contenido_html" = "contenido_html" || '
<h3>📖 Lectura de la semana: Chiavenato (2011), funciones y subsistemas</h3>
<p>Sigue cómo una decisión en un subsistema afecta a los demás. El texto y las páginas los entrega el equipo docente.</p>
<p>Mientras lees, responde:</p>
<ul><li>¿Qué subsistema se resiente primero cuando la selección es mala?</li><li>¿En qué subsistema se origina el problema de Producciones Sigma?</li></ul>
<p>Lo que no te quede claro, anótalo en «Tu semana» y llévalo a la clase.</p>'
WHERE "modulo_id" IN (SELECT m."id" FROM "modulos" m JOIN "cursos" c ON c."id" = m."curso_id" WHERE c."slug" IN ('gch','gestion-capital-humano') AND m."codigo" = 'MOD-03') AND "title" LIKE '%Lectura complementaria: Los subsistemas como un ciclo de vida' AND "contenido_html" NOT LIKE '%Lectura de la semana:%';
UPDATE "items_contenido" SET "contenido_html" = "contenido_html" || '
<h3>📖 Lectura de la semana: Le Boterf (2001), competencias</h3>
<p>Atiende a la diferencia entre tener conocimientos y actuar con competencia en una situación real. El texto y las páginas los entrega el equipo docente.</p>
<p>Mientras lees, responde:</p>
<ul><li>¿Por qué saber algo no basta para ser competente?</li><li>¿Qué evidencia le pedirías a un postulante para creer que tiene una competencia?</li></ul>
<p>Lo que no te quede claro, anótalo en «Tu semana» y llévalo a la clase.</p>'
WHERE "modulo_id" IN (SELECT m."id" FROM "modulos" m JOIN "cursos" c ON c."id" = m."curso_id" WHERE c."slug" IN ('gch','gestion-capital-humano') AND m."codigo" = 'MOD-03') AND "title" LIKE '%Lectura complementaria: La entrevista por competencias' AND "contenido_html" NOT LIKE '%Lectura de la semana:%';
UPDATE "items_contenido" SET "contenido_html" = "contenido_html" || '
<h3>📖 Lectura de la semana: Robbins (2009), motivación, cultura y clima</h3>
<p>Relaciona cada concepto con algo que se pueda observar en un equipo. El texto y las páginas los entrega el equipo docente.</p>
<p>Mientras lees, responde:</p>
<ul><li>¿En qué se diferencian el clima y la cultura?</li><li>¿Qué explica mejor la rotación en Producciones Sigma: la motivación, el clima o la cultura?</li></ul>
<p>Lo que no te quede claro, anótalo en «Tu semana» y llévalo a la clase.</p>'
WHERE "modulo_id" IN (SELECT m."id" FROM "modulos" m JOIN "cursos" c ON c."id" = m."curso_id" WHERE c."slug" IN ('gch','gestion-capital-humano') AND m."codigo" = 'MOD-04') AND "title" LIKE '%Lectura complementaria: Diseñar trabajos que motiven' AND "contenido_html" NOT LIKE '%Lectura de la semana:%';
UPDATE "items_contenido" SET "contenido_html" = "contenido_html" || '
<h3>📖 Lectura de la semana: Robbins (2009), cambio organizacional</h3>
<p>Busca por qué las personas se resisten y qué puede hacer quien lidera el cambio. El texto y las páginas los entrega el equipo docente.</p>
<p>Mientras lees, responde:</p>
<ul><li>¿Qué resistencias nacen de la persona y cuáles de la organización?</li><li>¿Qué harías primero con los mandos medios de Producciones Sigma?</li></ul>
<p>Lo que no te quede claro, anótalo en «Tu semana» y llévalo a la clase.</p>'
WHERE "modulo_id" IN (SELECT m."id" FROM "modulos" m JOIN "cursos" c ON c."id" = m."curso_id" WHERE c."slug" IN ('gch','gestion-capital-humano') AND m."codigo" = 'MOD-04') AND "title" LIKE '%Lectura complementaria: El campo de fuerzas en la práctica' AND "contenido_html" NOT LIKE '%Lectura de la semana:%';

-- Mini caso «Dos postulantes, una vacante», al final de la lección de selección y brechas.
INSERT INTO "items_contenido" ("modulo_id", "leccion_id", "title", "tipo_contenido", "duracion_min", "orden", "contenido_html", "updated_at")
SELECT l."modulo_id", l."id", '3.' || (COUNT(i."id") + 1) || ' Mini caso: Dos postulantes, una vacante', 'Lectura', 15, COALESCE(MAX(i."orden"), 0) + 1, '<h2>Dos postulantes, una vacante</h2>
<p><em>Caso ficticio. Se resuelve por tu cuenta; las dudas se ven en clase.</em></p>
<p>En <strong>Frigorífico Puerto Claro</strong> renunciaron 5 de 18 personas de un turno. Dijeron que la supervisión las trataba mal. Hoy buscan a alguien para supervisar ese turno.</p>
<table>
<thead><tr><th>Competencia (niveles de 1 a 5)</th><th>Pide el cargo</th><th>Carla</th><th>Andrés</th></tr></thead>
<tbody>
<tr><td>Comunicación con el equipo</td><td>4</td><td>4</td><td>2</td></tr>
<tr><td>Organización de turnos</td><td>4</td><td>3</td><td>4</td></tr>
<tr><td>Conocimiento del proceso</td><td>3</td><td>2</td><td>5</td></tr>
<tr><td>Uso de planillas</td><td>3</td><td>3</td><td>4</td></tr>
</tbody>
</table>
<blockquote><strong>Tu decisión:</strong> calcula la brecha de cada postulante. ¿A quién eliges y qué harías en su primer mes? Escríbelo antes de seguir leyendo.</blockquote>
<h3>Cuando ya hayas decidido</h3>
<p><strong>Dato nuevo:</strong> la capacitación en el proceso dura 2 semanas. La empresa no tiene un programa de comunicación para jefaturas. ¿Cambia tu decisión?</p>
<p>Anota tus dudas en «Tu semana» para conversarlas en clase.</p>', CURRENT_TIMESTAMP
FROM "lecciones" l LEFT JOIN "items_contenido" i ON i."leccion_id" = l."id"
WHERE l."modulo_id" IN (SELECT m."id" FROM "modulos" m JOIN "cursos" c ON c."id" = m."curso_id" WHERE c."slug" IN ('gch','gestion-capital-humano') AND m."codigo" = 'MOD-03') AND l."title" LIKE 'Lección 3:%'
GROUP BY l."id", l."modulo_id"
HAVING COUNT(*) FILTER (WHERE i."title" LIKE '%Dos postulantes, una vacante%') = 0;
