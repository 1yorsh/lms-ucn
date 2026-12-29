# Instalar el LMS en un servidor (Docker)

El LMS queda publicado bajo una ruta, por ejemplo `https://eic-proyectos.ucn.cl/guanaquero`, y responde
en la misma ruta dentro del servidor: `http://localhost/guanaquero`.

## Requisitos

- Docker con Docker Compose v2.24 o posterior.
- 4 GB de RAM para compilar y 30 GB de disco: unos 10 para la instalación y 20 para datos (ver [Espacio](#espacio-en-disco)).
- Salida a internet: Docker Hub y npm para compilar, y Google para el ingreso.

## Instalación

```bash
git clone --depth 1 https://github.com/1yorsh/lms-ucn.git
cd lms-ucn
cp .env.docker.example .env      # y completar (tabla de abajo)
docker compose build
docker compose up -d
```

La primera vez se crean las tablas, se carga el curso Gestión de Capital Humano y se crea el administrador.
Abrir `http://localhost/guanaquero`.

`docker compose ps -a` debe mostrar `bd` y `app` como *healthy* y `preparar` como *Exited (0)*: ese servicio
prepara la base de datos y termina.

### Variables de `.env`

| Variable | Obligatoria | Valor |
|---|---|---|
| `RUTA_BASE` | sí | `guanaquero` |
| `URL_SITIO` | sí | Dirección pública sin la ruta: `https://eic-proyectos.ucn.cl`. Para probar en el servidor: `http://localhost` |
| `PUERTO` | no | Puerto HTTP, por defecto `80`. Detrás de un proxy conviene `127.0.0.1:8080` |
| `POSTGRES_PASSWORD` | sí | `openssl rand -hex 32` (sólo letras y números, porque va dentro de una URL) |
| `AUTH_SECRET` | sí | `openssl rand -hex 32` |
| `ADMIN_CORREO`, `ADMIN_NOMBRE` | sí | Primer administrador |
| `ADMIN_PASSWORD` | si no hay Google | Mínimo 10 caracteres |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | para ingresar con Google | Ver [Ingreso con Google](#ingreso-con-google) |
| `DOMINIOS_GOOGLE` | no | Por defecto `ucn.cl,alumnos.ucn.cl` |
| `DOCENTES_EMAILS` | no | Correos que entran como docentes la primera vez que usan Google |

`RUTA_BASE` y `URL_SITIO` quedan fijas al compilar. Si cambian, hay que repetir `docker compose build`.

## Ingreso con Google

En Google Cloud, crear un **ID de cliente de OAuth** de tipo *Aplicación web* con esta URI de redirección autorizada:

```
https://eic-proyectos.ucn.cl/guanaquero/api/auth/callback/google
```

Para probar en el servidor se puede agregar también `http://localhost/guanaquero/api/auth/callback/google`.
El LMS sólo pide `openid`, `email` y `profile`: recibe nombre, correo y foto de perfil, y no guarda la foto.

Sólo entran correos verificados de `DOMINIOS_GOOGLE`. Quien entra por primera vez queda como estudiante y no ve
ningún curso hasta que el docente lo inscribe.

## Proxy de la universidad

El proxy debe pasar la ruta **sin quitarla**. Ejemplo para Nginx con `PUERTO=127.0.0.1:8080`:

```nginx
location /guanaquero {
    proxy_pass http://127.0.0.1:8080;          # sin barra al final: conserva /guanaquero
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    client_max_body_size 500m;                 # videos que suben los docentes
    proxy_request_buffering off;
    proxy_read_timeout 3600s;
    proxy_send_timeout 3600s;
}
```

## Operación

```bash
# Actualizar a la última versión (las tablas se actualizan solas)
git pull && docker compose build && docker compose up -d

# Registros
docker compose logs -f app

# Usuarios
docker compose run --rm preparar npm run usuario -- listar
docker compose run --rm preparar npm run usuario -- crear --correo ana@ucn.cl --nombre "Ana Pérez" --rol DOCENTE
```

### Respaldos

Hay que respaldar la base y los archivos subidos. El código y los videos del curso están en el repositorio.

```bash
docker compose exec -T bd pg_dump -U lms -Fc lms > lms-$(date +%F).dump
docker compose exec -T app tar -C /datos -cf - archivos > archivos-$(date +%F).tar
```

Para restaurar:

```bash
docker compose stop app
docker compose exec -T bd pg_restore -U lms -d lms --clean --if-exists < lms-AAAA-MM-DD.dump
docker compose start app
docker compose exec -T app tar -C /datos -xf - < archivos-AAAA-MM-DD.tar
```

`docker compose down` conserva los datos. **`docker compose down -v` los borra.**

## Espacio en disco

| Qué | Tamaño |
|---|---|
| Repositorio, imágenes y caché de compilación | unos 9 GB; `docker builder prune` libera la caché |
| Entregas | máximo 25 MB por archivo, 4 trabajos por equipo en el semestre |
| Material y videos nuevos de los docentes | máximo 50 MB por documento y 500 MB por video |

Estimación en el peor caso, con 60 estudiantes por curso en equipos de 5 (12 equipos × 4 trabajos × 25 MB = 1,2 GB de entregas):

| Cursos | Primer semestre | Cada semestre siguiente |
|---|---|---|
| 1 | 2 GB (entregas, unos 20 videos de 25 MB y 300 MB de material) | 1,2 GB |
| 4 | 8 GB | 5 GB |

Para datos, 5 GB alcanzan para un curso durante dos semestres. Con cuatro cursos se recomiendan 20 GB, unos tres semestres.

## Seguridad

- **Contenedores:** la aplicación corre sin root, sin capacidades del sistema y sin poder ganar privilegios.
  La base de datos no publica puertos.
- **Sesión:** cookie firmada, `HttpOnly`, `SameSite=Lax`, `Secure` con HTTPS y limitada a `/guanaquero`, para no
  compartirla con otros proyectos del mismo dominio. Dura 12 horas.
- **Contraseñas:** guardadas con bcrypt. Cinco intentos fallidos bloquean el correo por 15 minutos.
- **Permisos:** se revisan en el servidor en cada acción (administrador, docente del curso, estudiante inscrito).
- **Archivos:** fuera de la carpeta pública, con nombre al azar y lista cerrada de tipos. Se abren sólo con sesión y permiso;
  una entrega la ven quien la subió y los docentes del curso.
- **Contenido HTML:** lo que escriben los docentes se limpia con `sanitize-html`. Las consultas a la base usan Prisma, sin SQL armado a mano.
- **Claves:** sólo en `.env`, que Git ignora.
- **Límites conocidos:** los videos incluidos en `public/videos` se pueden abrir sin iniciar sesión si se conoce su dirección.
  La nota de los simuladores se calcula en el navegador; el servidor sólo comprueba que se abrió y que pasó un tiempo mínimo.
- **Dependencias:** `npm audit` informa avisos sin corrección en la versión que usamos: `zod` (agotamiento de memoria con
  datos muy grandes; los formularios aceptan hasta 2 MB y piden sesión, salvo el ingreso) y dos paquetes de la herramienta
  de línea de comandos de Prisma, que no forma parte del sitio.
