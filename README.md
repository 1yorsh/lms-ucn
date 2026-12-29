# LMS · Gestión de Capital Humano (UCN)

Plataforma de aprendizaje estilo Coursera que reemplaza el prototipo **Power Apps + SharePoint**.
Mantiene las 4 listas del prototipo (Módulos, Lecciones, ItemsContenido, ProgresoEstudiante) como tablas
relacionales en PostgreSQL y agrega varios cursos con roles jerárquicos.

## Roles

| Rol | Qué puede hacer |
|---|---|
| `ADMIN` | Crea cursos del portafolio, asigna docentes, inscribe estudiantes, gestiona usuarios y roles. Entra a todos los cursos. |
| `DOCENTE` | Entra sólo a los cursos donde está asignado: constructor de módulos, seguimiento e inscripción de estudiantes. |
| `ESTUDIANTE` | Ve los cursos en que está inscrito (si están Abiertos). El resto de la malla aparece bloqueado. |

La asignación docente/estudiante por curso vive en la tabla `inscripciones`. Estados de un curso:
`Borrador` (sólo admin y docentes), `Proximamente` (visible, sin acceso) y `Abierto`.

| Ruta | Quién | Qué hace |
|---|---|---|
| `/login` | todos | Acceso con correo y contraseña (y Google o Microsoft 365 opcional) |
| `/cursos` | todos | Portafolio: cursos propios y resto de la malla |
| `/curso?c=<slug>` | inscritos, docentes del curso, admin | Temario en acordeón, bloqueos, meta diaria, visor de video/lectura/quiz |
| `/docente?curso=<slug>&tab=seguimiento` | docente del curso, admin | KPIs, buscador de estudiantes y desglose por píldora |
| `/docente?curso=<slug>&tab=constructor` | docente del curso, admin | Autoría no-code en 3 columnas + constructor visual de quizzes |
| `/docente?curso=<slug>&tab=estudiantes` | docente del curso, admin | Inscribir o quitar estudiantes (pegando correos) |
| `/docente/desarrollo` | docentes, admin | Desarrollo docente: 6 videos tutoriales, pasos escritos y avance de cada docente (tabla `tutoriales`) |
| `/admin` | sólo ADMIN | Cursos (crear, editar, asignar docentes), Usuarios y roles, y Tutoriales (subir, reemplazar, esconder y ordenar) |

## Stack

Next.js 15 (App Router, Server Actions) · TypeScript · Tailwind CSS 4 · Lucide · Prisma 6 + PostgreSQL ·
Auth.js v5 (JWT, credenciales + Google o Microsoft Entra ID opcionales) · Zod · sanitize-html.

## Puesta en marcha local

Requisitos: Node 20+ y Docker (o cualquier PostgreSQL 14+).

```bash
docker compose -f docker-compose.dev.yml up -d   # PostgreSQL 16 en localhost:5432 (usuario/clave/db: lms)
cp .env.example .env          # y cambia AUTH_SECRET (npx auth secret)
npm install
npx prisma migrate dev        # crea las tablas
npm run db:seed               # importa prisma/data/*.csv + contenido y usuarios demo
npm run dev                   # http://localhost:3000
```

Cuentas demo (contraseña `Lms2026!`):

| Correo | Rol | Estado inicial |
|---|---|---|
| `docente@ucn.cl` | DOCENTE | acceso a Panel Docente |
| `valentina.rojas@alumnos.ucn.cl` | ESTUDIANTE | Lección 1 completa (quiz 67 %) + 1 píldora hoy, 5/18 |
| `ejemplo.estudiante@alumnos.ucn.cl` | ESTUDIANTE | 1/18 (registro real del CSV exportado) |

`npm run db:seed` sólo corre sobre una base vacía. Para borrar todo y recrear los datos demo usa `npm run db:reseed`.

**Producción:** [INSTALACION-UCN.md](INSTALACION-UCN.md) para un servidor propio con Docker, o
[DEPLOY.md](DEPLOY.md) para Neon + Vercel.

### Usuarios desde la terminal

```bash
npm run usuario -- listar
npm run usuario -- crear --correo ana@alumnos.ucn.cl --nombre "Ana Pérez" --rol ESTUDIANTE
npm run usuario -- password --correo ana@alumnos.ucn.cl
```
En producción los mismos comandos se ejecutan con `prod:usuario` (leen `.env.produccion`).

## Estructura

```
prisma/
  schema.prisma          4 tablas del prototipo + usuarios
  migrations/            SQL generado (ON DELETE CASCADE incluido)
  data/LMS_*.csv         export original de SharePoint
  seed.ts                importador CSV → BD + usuarios/progreso de prueba
  seed-data.ts           contenido que reemplaza los marcadores [PEGAR_…] del export
scripts/usuario.ts       crear usuarios, cambiar contraseñas y roles desde la terminal
src/
  auth.ts / auth.config.ts / middleware.ts   Auth.js + protección por rol
  lib/
    progress-engine.ts   motor de bloqueos (secuencial + desafío final), compartido cliente/servidor
    quiz.ts              esquema exacto de datos_json, calificación
    video.ts             detección YouTube / Vimeo / .mp4
    sanitize.ts          limpieza del HTML de lecturas
  server/
    queries/             lecturas (curso, analítica, árbol del constructor)
    actions/progreso.ts  marcarCompletado · validarRespuesta · enviarQuiz
    actions/constructor.ts  guardar/eliminar/mover módulos, lecciones y píldoras
    services/acceso.ts   valida en el servidor que la píldora esté desbloqueada
  app/
    curso/ docente/ login/
    api/modulos, api/modulos/[id], api/progreso, api/docente/analitica
  components/
    curso/               header, sidebar, visor, reproductor, motor de quizzes
    docente/             seguimiento, constructor, editor HTML, quiz builder
    ui/                  botón, badge, barra de progreso, modal, toasts
```

## Modelo de datos

Igual al prototipo, con estos ajustes:

- **`usuarios`** (nuevo): nombre, correo único, rol, hash de contraseña. `progreso_estudiante` guarda `usuario_id` (FK) **y** `correo_estudiante`; hay índice único en `(correo_estudiante, item_id)` como en SharePoint y en `(usuario_id, item_id)`.
- **`modulos.codigo`** (`MOD-02`): viene de `CodigoModulo` del export y alimenta el badge del header y las píldoras `MÓD 2`.
- **`lecciones.objetivo`**: viene de `ObjetivoLeccion`.
- **`progreso_estudiante.intentos`**: número de envíos del quiz. `puntaje_actividad` guarda el **mejor** intento y `fecha_completado` la primera vez que se completó (los reintentos no inflan la meta diaria).
- Todas las FK tienen `ON DELETE CASCADE` (ver `prisma/migrations/*/migration.sql`).

## Reglas de negocio

- **Bloqueo secuencial** (por módulo): la píldora N exige la N-1, en el orden `leccion.orden * 100 + item.orden` de todo el módulo.
- **Desafío final**: la última lección se abre cuando hay `lecciones_req_desafio` lecciones previas con todas sus píldoras completas. Con `0` se desactiva.
- El motor corre en el navegador (candados 🔒 y avisos) y **se vuelve a ejecutar en el servidor** en cada acción, así que no se puede saltar un bloqueo llamando a la API.
- **Quizzes**: el navegador recibe las preguntas **sin** `ok` ni `fb`. Cada respuesta se valida en el servidor, que devuelve la retroalimentación. La nota final se recalcula en el servidor y se guarda sola al responder la última pregunta.
- **Meta diaria**: 3 píldoras completadas hoy (zona horaria del navegador), contando todos los módulos.
- **Analítica**: sólo cuenta usuarios con rol ESTUDIANTE. "Activo" significa al menos 1 registro en el módulo, y rezago es avance < 30 %.
- El HTML de lecturas se sanitiza al guardar y al servir.

## API REST (JSON, requiere sesión)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/modulos` | Módulos publicados (el docente recibe también borradores) |
| GET | `/api/modulos/:id` | Temario completo sin respuestas de quizzes |
| GET | `/api/progreso?moduloId=` | Progreso del usuario autenticado |
| GET | `/api/docente/analitica?moduloId=` | KPIs y progreso por estudiante (403 si no es DOCENTE) |

Las escrituras usan Server Actions tipadas (`src/server/actions`), con validación Zod y verificación de rol.

## Inicio de sesión con Microsoft 365 (opcional)

Paso a paso en [DEPLOY.md §8](DEPLOY.md#8-ingreso-con-cuentas-microsoft-365-entra-id). Redirect URI:
`https://<tu-dominio>/api/auth/callback/microsoft-entra-id`.

## Despliegue

Ver [DEPLOY.md](DEPLOY.md). Resumen: PostgreSQL en Neon (São Paulo) con `DATABASE_URL` pooled y `DIRECT_URL` directa,
`npm run prod:migrate && npm run prod:seed` desde tu PC, y en Vercel el Build Command `npm run vercel-build` con
`DATABASE_URL`, `DIRECT_URL` y `AUTH_SECRET`.

## Contenido de ejemplo

Los CSV exportados traen marcadores (`[PEGAR_URL_VIDEO_MAX_6MIN]`, `[PEGAR_CODIGO_HTML_…]`). El seed los reemplaza con
lecturas y quizzes de 3 preguntas escritos como ejemplo, y usa un video CC0 de muestra (MDN) en todas las cápsulas.
Reemplázalos desde el Constructor de Módulos: el campo de video acepta `.mp4` y enlaces de YouTube o Vimeo, y el
quiz builder permite **Importar JSON** con el formato de `DatosJSON`.
