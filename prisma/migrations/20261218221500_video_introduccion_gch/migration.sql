-- Video de introducción de GCH (Ucenin a 60 fps, paleta oscura) con portada y capítulos.
-- No pisa un video que el docente ya haya cargado desde el panel.
UPDATE "cursos" SET
  "intro_video_url" = '/videos/introduccion-gch.mp4',
  "intro_portada_url" = '/videos/introduccion-gch.jpg',
  "intro_duracion_seg" = 95,
  "intro_capitulos" = '[{"seg":0,"titulo":"Bienvenida"},{"seg":12,"titulo":"Lo que ya saben"},{"seg":22,"titulo":"Lo fundamental: personas"},{"seg":32,"titulo":"Tu rol como gestor"},{"seg":43,"titulo":"Tu primer desafío"},{"seg":53,"titulo":"Autonomía"},{"seg":67,"titulo":"Retroalimentación y gran desafío"},{"seg":85,"titulo":"Aprender a dirigir tu aprendizaje"}]'::jsonb
WHERE "slug" = 'gestion-capital-humano';
