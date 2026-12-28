-- AlterTable
ALTER TABLE "cursos" ADD COLUMN     "semanas_visibles" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "semanas_curso" (
    "id" SERIAL NOT NULL,
    "curso_id" INTEGER NOT NULL,
    "numero" INTEGER NOT NULL,
    "inicio" DATE NOT NULL,
    "ciclo" TEXT,
    "tema" TEXT NOT NULL,
    "tareas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "leccion_ids" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "eventos" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "semanas_curso_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "semanas_curso_curso_id_numero_key" ON "semanas_curso"("curso_id", "numero");

-- AddForeignKey
ALTER TABLE "semanas_curso" ADD CONSTRAINT "semanas_curso_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "cursos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Calendario de GCH 2027-1 (modelo por ciclos, versión 0). Queda oculto para los estudiantes
-- ("semanas_visibles" = false) hasta que el docente lo publique en Panel Docente → Calendario.
-- Las lecciones se buscan por código de módulo y comienzo del título; sólo toca el curso GCH.
INSERT INTO "semanas_curso" ("curso_id", "numero", "inicio", "ciclo", "tema", "tareas", "leccion_ids", "eventos", "updated_at")
SELECT c."id", s."numero", s."inicio"::DATE, s."ciclo", s."tema", s."tareas",
  ARRAY(
    SELECT l."id" FROM jsonb_array_elements(s."lecciones"::JSONB) r
    JOIN "modulos" m ON m."curso_id" = c."id" AND m."codigo" = r->>0
    JOIN "lecciones" l ON l."modulo_id" = m."id" AND starts_with(l."title", r->>1)
    ORDER BY m."orden", l."orden"
  ),
  s."eventos"::JSONB, CURRENT_TIMESTAMP
FROM "cursos" c
CROSS JOIN (VALUES
  (1, '2027-03-08', 'Ciclo 1: Rol del gestor', 'Conocer el curso y la plataforma', ARRAY['Lectura: Ulrich (1995), los roles de recursos humanos', 'Formar equipo y anotar tus dudas', 'Avanzar en el Trabajo aplicado 1: Rol del gestor y primer diagnóstico']::TEXT[], '[["MOD-01","Lección 1:"],["MOD-01","Lección 2:"]]', '[{"tipo":"clase","fecha":"2027-03-09","titulo":"Primera clase","detalle":"Conoces el curso, las reglas, el uso de la IA y la plataforma. No requiere preparación."}]'),
  (2, '2027-03-15', 'Ciclo 1: Rol del gestor', 'Propuesta de valor y visión moderna', ARRAY['Lectura: Ulrich (1995), propuesta de valor', 'Anotar tus dudas para la clase', 'Avanzar en el Trabajo aplicado 1: Rol del gestor y primer diagnóstico']::TEXT[], '[["MOD-01","Lección 3:"],["MOD-01","Lección 4:"]]', '[{"tipo":"clase","fecha":"2027-03-16","titulo":"¿Qué rol necesita este caso?","detalle":"Dudas y retroalimentación de las lecciones 1 y 2 de Rol del gestor."},{"tipo":"ayudantia","fecha":"2027-03-16","titulo":"Mini caso: El jefe que hacía los cuatro roles","detalle":""}]'),
  (3, '2027-03-22', 'Ciclo 1: Rol del gestor', 'Empieza el análisis: diagnóstico y modelos', ARRAY['Lectura: Rodríguez (2004), diagnóstico organizacional', 'Anotar tus dudas para la clase', 'Preparar el Bootcamp 1: revisar el caso y sus antecedentes']::TEXT[], '[["MOD-02","Lección 1:"],["MOD-02","Lección 2:"]]', '[{"tipo":"clase","fecha":"2027-03-23","titulo":"¿Cómo influyen las personas en los resultados?","detalle":"Dudas y retroalimentación de las lecciones 3 y 4 de Rol del gestor."},{"tipo":"ayudantia","fecha":"2027-03-23","titulo":"Mini caso: El error que se repite","detalle":""},{"tipo":"feriado","fecha":"2027-03-26","titulo":"Viernes Santo","detalle":""},{"tipo":"entrega","fecha":"2027-03-29","titulo":"Trabajo aplicado 1: Rol del gestor y primer diagnóstico","detalle":"Se sube a la plataforma."}]'),
  (4, '2027-03-29', 'Ciclo 1: Rol del gestor', 'Cierre del ciclo 1', ARRAY['Preparar el Bootcamp 1: antecedentes, roles y herramientas', 'Mejorar el Trabajo aplicado 1 con los comentarios']::TEXT[], '[["MOD-01","Desafío final"]]', '[{"tipo":"simulacion","fecha":"2027-03-30","titulo":"Simulación 1: cinco áreas, cinco versiones","detalle":"Clase y ayudantía juntas (180 min). No lleva nota."},{"tipo":"bootcamp","fecha":"2027-04-03","titulo":"Bootcamp 1: casos ficticios","detalle":"De 8:00 a 14:00. Sin nota."}]'),
  (5, '2027-04-05', 'Ciclo 2: Análisis organizacional', 'Matriz de Vester', ARRAY['Lectura: Rodríguez (2004), análisis causal', 'Anotar tus dudas para la clase', 'Avanzar en el Trabajo aplicado 2: Análisis del caso', 'Autoanálisis y revisión del Bootcamp 1, con un compromiso de mejora']::TEXT[], '[["MOD-02","Lección 3:"]]', '[{"tipo":"clase","fecha":"2027-04-06","titulo":"¿Cómo distingo un síntoma de una causa?","detalle":"Comentarios del Bootcamp 1 y dudas de las lecciones 1 y 2 de Análisis organizacional."},{"tipo":"ayudantia","fecha":"2027-04-06","titulo":"Mini caso: ¿Síntoma o causa?","detalle":""}]'),
  (6, '2027-04-12', NULL, 'Semana de evaluaciones: sin actividades del curso', ARRAY[]::TEXT[], '[]', '[]'),
  (7, '2027-04-19', 'Ciclo 2: Análisis organizacional', 'Árbol de problemas con mirada en las personas', ARRAY['Lectura: Rodríguez (2004), del problema al objetivo', 'Anotar tus dudas para la clase', 'Avanzar en el Trabajo aplicado 2: Análisis del caso', 'Preparar el Bootcamp 2: repasar cómo separar hechos, síntomas y causas']::TEXT[], '[["MOD-02","Lección 4:"]]', '[{"tipo":"clase","fecha":"2027-04-20","titulo":"¿Cómo justifico un número en la matriz de Vester?","detalle":"Dudas y retroalimentación de la lección 3 de Análisis organizacional."},{"tipo":"ayudantia","fecha":"2027-04-20","titulo":"Mini caso: La matriz que hizo la IA","detalle":""}]'),
  (8, '2027-04-26', 'Ciclo 2: Análisis organizacional', 'Integrar el análisis', ARRAY['Preparar el Bootcamp 2: repasar Vester y árbol, y practicar preguntas']::TEXT[], '[["MOD-02","Desafío final"]]', '[{"tipo":"simulacion","fecha":"2027-04-27","titulo":"Simulación 2: entrevistar a una jefatura que evade las preguntas","detalle":"Clase y ayudantía juntas (180 min). No lleva nota."},{"tipo":"entrega","fecha":"2027-04-30","titulo":"Trabajo aplicado 2: Análisis del caso","detalle":"Se sube a la plataforma."},{"tipo":"feriado","fecha":"2027-05-01","titulo":"Día del Trabajador","detalle":""}]'),
  (9, '2027-05-03', 'Ciclo 2: Análisis organizacional', 'Semana Mechona y cierre del ciclo 2', ARRAY[]::TEXT[], '[]', '[{"tipo":"bootcamp","fecha":"2027-05-08","titulo":"Bootcamp 2: un caso creado desde la UCN","detalle":"De 8:00 a 14:00. Vale 10 %."}]'),
  (10, '2027-05-10', 'Ciclo 3: Subsistemas y cargos', 'Subsistemas: dónde se origina el problema', ARRAY['Lectura: Chiavenato (2011), funciones y subsistemas', 'Anotar tus dudas para la clase', 'Avanzar en el Trabajo aplicado 3: Subsistemas, perfil de cargo y brechas', 'Autoanálisis y revisión del Bootcamp 2, con un compromiso de mejora']::TEXT[], '[["MOD-04","Lección 1:"],["MOD-04","Lección 2:"]]', '[{"tipo":"clase","fecha":"2027-05-11","titulo":"¿Cuál era el problema central del Bootcamp 2?","detalle":"Comentarios del Bootcamp 2."},{"tipo":"ayudantia","fecha":"2027-05-11","titulo":"Mini caso: Del árbol a los objetivos","detalle":""}]'),
  (11, '2027-05-17', 'Ciclo 3: Subsistemas y cargos', 'Perfil de cargo y brechas', ARRAY['Resolver por tu cuenta el mini caso Dos postulantes, una vacante (hasta el 31 de mayo)', 'Subir a la plataforma el Trabajo aplicado 3: Subsistemas, perfil de cargo y brechas (hasta el 31 de mayo)', 'Lectura: Le Boterf (2001), competencias', 'Preparar el Bootcamp 3: estudiar los antecedentes de tu cliente']::TEXT[], '[["MOD-04","Lección 3:"],["MOD-04","Lección 4:"]]', '[{"tipo":"clase","fecha":"2027-05-18","titulo":"¿En qué subsistema se origina un problema?","detalle":"Dudas y retroalimentación de las lecciones 1 y 2 de Subsistemas."},{"tipo":"ayudantia","fecha":"2027-05-18","titulo":"Mini caso: ¿Qué subsistema falló?","detalle":""},{"tipo":"feriado","fecha":"2027-05-21","titulo":"Glorias Navales","detalle":""}]'),
  (12, '2027-05-24', NULL, 'Semana de autocuidado: sin actividades del curso', ARRAY[]::TEXT[], '[]', '[{"tipo":"entrega","fecha":"2027-05-31","titulo":"Trabajo aplicado 3: Subsistemas, perfil de cargo y brechas","detalle":"Último día para subirlo a la plataforma."}]'),
  (13, '2027-05-31', 'Ciclo 3: Subsistemas y cargos', 'Cierre del ciclo 3', ARRAY['Preparar el Bootcamp 3: antecedentes, roles y herramientas', 'Mejorar el Trabajo aplicado 3 con los comentarios']::TEXT[], '[["MOD-04","Desafío final"]]', '[{"tipo":"simulacion","fecha":"2027-06-01","titulo":"Simulación 3: primera reunión con un cliente","detalle":"Clase y ayudantía juntas (180 min). También se ven las dudas del caso Dos postulantes. No lleva nota."},{"tipo":"bootcamp","fecha":"2027-06-05","titulo":"Bootcamp 3: tres clientes reales","detalle":"De 8:00 a 14:00. Vale 30 %."}]'),
  (14, '2027-06-07', 'Ciclo 4: Clima y cambio', 'Motivación, clima y resistencia', ARRAY['Lectura: Robbins (2009), motivación, cultura y clima', 'Anotar tus dudas para la clase', 'Avanzar en el Trabajo aplicado 4: Plan de cambio centrado en las personas', 'Autoanálisis y revisión del Bootcamp 3, con un compromiso de mejora']::TEXT[], '[["MOD-03","Lección 1:"],["MOD-03","Lección 2:"]]', '[{"tipo":"clase","fecha":"2027-06-08","titulo":"¿Qué propuesta respondió mejor a su cliente?","detalle":"Comentarios del Bootcamp 3."},{"tipo":"ayudantia","fecha":"2027-06-08","titulo":"Mini caso: ¿Cómo recibirían tu propuesta?","detalle":""}]'),
  (15, '2027-06-14', NULL, 'Semana de evaluaciones: sin actividades del curso', ARRAY[]::TEXT[], '[]', '[{"tipo":"feriado","fecha":"2027-06-21","titulo":"Pueblos Indígenas","detalle":""}]'),
  (16, '2027-06-21', 'Ciclo 4: Clima y cambio', 'Plan de cambio centrado en las personas', ARRAY['Lectura: Robbins (2009), cambio organizacional', 'Preparar el Bootcamp 4: estudiar los antecedentes de la organización']::TEXT[], '[["MOD-03","Lección 3:"],["MOD-03","Lección 4:"]]', '[{"tipo":"clase","fecha":"2027-06-22","titulo":"¿Por qué las personas se resisten a un cambio?","detalle":"Dudas y retroalimentación de las lecciones 1 y 2 de Motivación y cambio."},{"tipo":"ayudantia","fecha":"2027-06-22","titulo":"Mini caso: El bono que desmotivó","detalle":""},{"tipo":"entrega","fecha":"2027-06-26","titulo":"Trabajo aplicado 4: Plan de cambio centrado en las personas","detalle":"Se sube a la plataforma."},{"tipo":"feriado","fecha":"2027-06-28","titulo":"San Pedro y San Pablo","detalle":""}]'),
  (17, '2027-06-28', 'Ciclo 4: Clima y cambio', 'Cierre del ciclo 4 y del curso', ARRAY['Preparar el Bootcamp 4', 'Mejorar el Trabajo aplicado 4 con los comentarios']::TEXT[], '[["MOD-03","Desafío final"]]', '[{"tipo":"simulacion","fecha":"2027-06-29","titulo":"Simulación 4: comunicar una mala noticia","detalle":"Clase y ayudantía juntas (180 min). No lleva nota."},{"tipo":"bootcamp","fecha":"2027-07-03","titulo":"Bootcamp 4: una organización real","detalle":"De 8:00 a 14:00. Vale 40 %."}]'),
  (18, '2027-07-05', NULL, 'Exámenes recuperativos y cierre de notas', ARRAY[]::TEXT[], '[]', '[]')
) AS s("numero", "inicio", "ciclo", "tema", "tareas", "lecciones", "eventos")
WHERE c."slug" IN ('gch', 'gestion-capital-humano');
