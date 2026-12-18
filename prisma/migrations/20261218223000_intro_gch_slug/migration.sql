-- En producción el curso GCH tiene slug "gch" (no "gestion-capital-humano"), así que las
-- migraciones 20261218183749 y 20261218221500 no tocaron ninguna fila. Repite ambas cargas
-- para cualquiera de los dos slugs.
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
WHERE "slug" IN ('gch', 'gestion-capital-humano') AND "intro_mensaje_html" IS NULL AND "intro_video_url" IS NULL;

UPDATE "cursos" SET
  "intro_video_url" = '/videos/introduccion-gch.mp4',
  "intro_portada_url" = '/videos/introduccion-gch.jpg',
  "intro_duracion_seg" = 95,
  "intro_capitulos" = '[{"seg":0,"titulo":"Bienvenida"},{"seg":12,"titulo":"Lo que ya saben"},{"seg":22,"titulo":"Lo fundamental: personas"},{"seg":32,"titulo":"Tu rol como gestor"},{"seg":43,"titulo":"Tu primer desafío"},{"seg":53,"titulo":"Autonomía"},{"seg":67,"titulo":"Retroalimentación y gran desafío"},{"seg":85,"titulo":"Aprender a dirigir tu aprendizaje"}]'::jsonb
WHERE "slug" IN ('gch', 'gestion-capital-humano');
