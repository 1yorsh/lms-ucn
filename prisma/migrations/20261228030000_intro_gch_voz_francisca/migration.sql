-- El video de introducción de GCH cambió de voz (mismo archivo y guion), así que sus capítulos
-- se corrieron unos segundos. Solo toca la introducción que sigue con el video original de 95 s:
-- si el docente la editó, se respeta.
UPDATE "cursos" SET
  "intro_duracion_seg" = 93,
  "intro_capitulos" = '[{"seg":0,"titulo":"Bienvenida"},{"seg":12,"titulo":"Lo que ya saben"},{"seg":21,"titulo":"Lo fundamental: personas"},{"seg":31,"titulo":"Tu rol como gestor"},{"seg":42,"titulo":"Tu primer desafío"},{"seg":51,"titulo":"Autonomía"},{"seg":66,"titulo":"Retroalimentación y gran desafío"},{"seg":84,"titulo":"Aprender a dirigir tu aprendizaje"}]'::jsonb
WHERE "slug" IN ('gch', 'gestion-capital-humano')
  AND "intro_video_url" = '/videos/introduccion-gch.mp4'
  AND "intro_duracion_seg" = 95;
