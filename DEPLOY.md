# Guía de despliegue: GitHub → Neon (PostgreSQL) → Vercel

Esta guía deja el LMS funcionando en internet en una dirección `https://<tu-proyecto>.vercel.app`. Después
explica cómo conectarlo con un dominio de la universidad y con las cuentas Microsoft 365 (Entra ID).

**Tiempo estimado:** 30 a 45 minutos. **Costo:** $0 con los planes gratuitos (ver [Planes](#10-planes-y-costos)).

```
 Tu PC ──git push──▶ GitHub (TromaxRd/lms-ucn) ──deploy automático──▶ Vercel (Next.js, región São Paulo)
   │                                                                     │
   └── npm run prod:seed / prod:usuario ──────────────▶ Neon PostgreSQL ◀┘  (región São Paulo)
```

---

## 0. Antes de empezar

Necesitas:

- [ ] Una cuenta de GitHub con acceso a `TromaxRd/lms-ucn`.
- [ ] **Node.js 20 o superior** en tu computador (`node -v`). Descárgalo en <https://nodejs.org> (versión LTS).
- [ ] **Git** (`git --version`). Descárgalo en <https://git-scm.com>.
- [ ] Un editor de texto (VS Code, por ejemplo).

> La primera carga de datos se hace **desde tu computador** contra la base de datos de producción. Vercel sólo
> ejecuta la aplicación.

---

## 1. Crear la base de datos en Neon

1. Entra a <https://console.neon.tech> y pulsa **Sign up**. Elige **Continue with GitHub** para usar la misma cuenta.
2. Se abre el asistente **Create project**. Llénalo así:
   | Campo | Valor |
   |---|---|
   | Project name | `lms-ucn` |
   | Postgres version | la que venga por defecto (16 o 17 sirven) |
   | Cloud provider | **AWS** |
   | Region | **AWS South America East 1 (São Paulo)** — `sa-east-1` |
3. Pulsa **Create project**. Llegarás al panel del proyecto.
4. Arriba a la derecha pulsa **Connect**. Se abre la ventana *Connect to your database*:
   - Branch: `production` (o `main`), Database: `neondb`, Role: `neondb_owner` (deja lo que venga).
   - **Activa "Connection pooling"** y copia la cadena. Es la **URL pooled**: su host contiene `-pooler`, por ejemplo
     `postgresql://neondb_owner:XXXX@ep-cool-name-123456-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require`
   - **Desactiva "Connection pooling"** y copia la otra. Es la **URL directa**, la misma pero **sin** `-pooler`.
5. Arma las dos variables. Agrega los parámetros exactamente como se ve aquí:

   ```env
   # La app usa la conexión pooled (aguanta muchas conexiones simultáneas)
   DATABASE_URL="postgresql://neondb_owner:XXXX@ep-...-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require&pgbouncer=true&connect_timeout=15"
   # Las migraciones usan la conexión directa
   DIRECT_URL="postgresql://neondb_owner:XXXX@ep-....sa-east-1.aws.neon.tech/neondb?sslmode=require"
   ```

   - Si la cadena que copiaste ya trae `&channel_binding=require`, puedes dejarlo.
   - `pgbouncer=true` le indica a Prisma que va a través del pool. `connect_timeout=15` da margen cuando Neon "despierta"
     la base tras un rato sin uso (el plan gratuito la suspende a los 5 minutos de inactividad).

> 🔒 Estas URL contienen la contraseña de la base de datos. No las subas a GitHub ni las pegues en chats.

---

## 2. Generar la clave `AUTH_SECRET`

Auth.js firma las sesiones con esta clave. En una terminal de tu computador ejecuta:

```bash
node -e "console.log(require('crypto').randomBytes(33).toString('base64'))"
```

Copia el texto que aparece (44 caracteres; funciona igual en Windows, Mac y Linux). Guárdala:
la usarás en Vercel. **Si la cambias después, todos los usuarios tendrán que volver a iniciar sesión.**

---

## 3. Cargar las tablas y los datos iniciales (desde tu PC)

1. Clona el repositorio e instala las dependencias:

   ```bash
   git clone https://github.com/TromaxRd/lms-ucn.git
   cd lms-ucn
   npm install
   ```

2. En la raíz del proyecto crea un archivo llamado **`.env.produccion`**. Ya está en `.gitignore`, así que no se subirá
   a GitHub. Su contenido:

   ```env
   DATABASE_URL="(URL pooled del paso 1)"
   DIRECT_URL="(URL directa del paso 1)"

   # Cuenta DOCENTE real que se creará en producción
   DOCENTE_CORREO="tu.correo@ucn.cl"
   DOCENTE_NOMBRE="Tu Nombre Apellido"
   DOCENTE_PASSWORD="una-clave-de-al-menos-10-caracteres"
   ```

3. Crea las tablas:

   ```bash
   npm run prod:migrate
   ```
   Debe terminar con `All migrations have been successfully applied.`

4. Carga el contenido (MOD-02 con sus 4 lecciones y 18 píldoras, más MOD-03 en borrador) y tu cuenta docente:

   ```bash
   npm run prod:seed
   ```
   Debe mostrar:
   ```
   → Base de datos: ep-...-pooler.sa-east-1.aws.neon.tech/neondb  (modo producción)
   ✓ Seed completado { modulos: 2, lecciones: 5, items: 20, progresos: 0, usuarios: 1 }
   ```
   - En producción **no** se crean las cuentas demo (`docente@ucn.cl`, `valentina…`) ni la contraseña `Lms2026!`.
   - El comando **se niega a correr si la base ya tiene datos**, así que nunca borra información real.

5. *(Opcional)* Borra `DOCENTE_PASSWORD` de `.env.produccion`; ya no hace falta.

---

## 4. Publicar en Vercel

1. Entra a <https://vercel.com/signup> → **Continue with GitHub** → elige el plan **Hobby** (si te lo pregunta).
2. En el panel pulsa **Add New…** (arriba a la derecha) → **Project**.
3. En **Import Git Repository** busca `lms-ucn` y pulsa **Import**.
   - Si no aparece, pulsa **Adjust GitHub App Permissions →**, y en GitHub, dentro de *Repository access*, agrega
     `lms-ucn` y guarda.
4. Se abre la pantalla **New Project** (Configure Project):
   | Campo | Valor |
   |---|---|
   | Project Name | `lms-ucn` (define la URL `lms-ucn.vercel.app` si está libre) |
   | Framework Preset | **Next.js** (se detecta solo) |
   | Root Directory | `./` |
5. Despliega **Build and Output Settings**. En **Build Command** activa el interruptor **Override** y escribe:
   ```
   npm run vercel-build
   ```
   (Desde el 19-12-2026 `vercel.json` ya fija este Build Command, así que el override es opcional.)
   El script (`scripts/vercel-build.mjs`) ejecuta `prisma generate`, y **solo en el deploy de producción**
   `prisma migrate deploy` (necesita `DIRECT_URL` en Production), y luego `next build`. Los previews de ramas
   no tocan la base. Deja *Output Directory* e *Install Command* como vienen.
6. Despliega **Environment Variables** y agrega estas (*Key* / *Value*). También puedes pegar varias líneas
   `CLAVE=valor` de una vez en el primer campo:

   | Key | Value | ¿Obligatoria? |
   |---|---|---|
   | `DATABASE_URL` | URL **pooled** del paso 1 (con `pgbouncer=true&connect_timeout=15`) | Sí |
   | `DIRECT_URL` | URL **directa** del paso 1 | Sí (la usan las migraciones en el build) |
   | `AUTH_SECRET` | la clave del paso 2 | Sí |

   **No** agregues `AUTH_URL` ni `AUTH_TRUST_HOST`: Vercel las resuelve solo. Tampoco agregues `DOCENTE_*`, que
   sólo se usan en tu PC.
7. Pulsa **Deploy**. Tarda de 1 a 3 minutos. Al terminar aparece *Congratulations!* → **Continue to Dashboard**.
8. Tu URL aparece en **Domains** (por ejemplo `https://lms-ucn.vercel.app`).

La región ya viene fijada en `vercel.json` (`"regions": ["gru1"]`, São Paulo), en la misma zona que Neon. Puedes
confirmarlo en **Settings → Functions → Function Region**.

---

## 5. Verificar que funciona

Revisa cada punto en tu URL de Vercel:

- [ ] `https://<tu-url>/` te redirige a `/login` y **no** aparece el recuadro "Cuentas de prueba".
- [ ] `https://<tu-url>/api/modulos` responde `{"error":"No autenticado"}`. Eso es correcto: la API exige sesión.
- [ ] Entras con `DOCENTE_CORREO` / `DOCENTE_PASSWORD` y ves el curso *MOD-02 | Análisis Organizacional y Situación Actual*.
- [ ] Aparece el botón **Panel Docente** y en **Seguimiento Alumnos** ves los 4 KPI en 0.
- [ ] En **Constructor de Módulos** editas el título de una píldora, guardas y el cambio queda tras recargar.
- [ ] Creas un estudiante de prueba (ver [6.2](#62-crear-estudiantes)), entras con él en una ventana de incógnito,
      completas una píldora y la ves reflejada en el Panel Docente.

Si algo falla, abre Vercel → tu proyecto → **Logs** (o **Deployments → (último) → Build Logs**) y busca el
mensaje en la [tabla de errores](#9-errores-comunes).

---

## 6. Operación diaria

Todos estos comandos se ejecutan en tu PC, dentro de la carpeta `lms-ucn`, y usan `.env.produccion`. Cada uno
imprime primero `→ Base de datos: …` para que confirmes que apunta a Neon y no a tu base local.

### 6.1 Cambiar la contraseña del docente (o de cualquier usuario)

```bash
npm run prod:usuario -- password --correo tu.correo@ucn.cl
```
Te pide la nueva contraseña por teclado (mínimo 10 caracteres), así no queda en el historial de la terminal.

### 6.2 Crear estudiantes u otros docentes

```bash
npm run prod:usuario -- crear --correo ana.perez@alumnos.ucn.cl --nombre "Ana Pérez" --rol ESTUDIANTE
npm run prod:usuario -- crear --correo otro.docente@ucn.cl --nombre "Otro Docente" --rol DOCENTE
```
Si el correo ya existe, actualiza su nombre, rol y contraseña.

Lo más simple es hacerlo desde la web: **Administración → Cursos → (curso)** para asignar docentes
e inscribir estudiantes pegando sus correos, y **Administración → Usuarios y roles** para crear cuentas.
Desde la terminal, una cuenta nueva no queda en ningún curso hasta inscribirla:

```bash
npm run prod:usuario -- inscribir --correo ana.perez@alumnos.ucn.cl --curso gestion-capital-humano
npm run prod:usuario -- inscribir --correo otro.docente@ucn.cl --curso organizacion-digital --rol DOCENTE
```

### 6.3 Ver, cambiar de rol o eliminar usuarios

Roles: `ADMIN` (crea cursos y asigna personas) > `DOCENTE` (sus cursos) > `ESTUDIANTE` (cursos inscritos).

```bash
npm run prod:usuario -- listar
npm run prod:usuario -- rol --correo ana.perez@alumnos.ucn.cl --rol DOCENTE
npm run prod:usuario -- eliminar --correo ana.perez@alumnos.ucn.cl     # borra también su progreso
```

> Para muchos estudiantes conviene el ingreso con Microsoft 365 ([sección 8](#8-ingreso-con-cuentas-microsoft-365-entra-id)):
> no hay que crear cuentas, porque se crean solas como ESTUDIANTE la primera vez que entran.

### 6.4 Publicar cambios de código

```bash
git add . && git commit -m "Describe el cambio" && git push
```
Vercel detecta el push a `main` y despliega en 1 a 3 minutos. Si abres un Pull Request, Vercel crea una URL de
**Preview** para probarlo antes de unirlo.

> ⚠️ Los Preview usan las mismas variables (y por lo tanto la misma base de datos) salvo que las separes en
> **Settings → Environment Variables**. Para probar sin tocar datos reales, crea una rama de base de datos en Neon
> (**Branches → Create branch**) y asígnala sólo al entorno *Preview*.

### 6.5 Cargar o actualizar los módulos del curso

El contenido de los módulos 1 a 4 (lecciones, lecturas, actividades y desafíos finales) está en `prisma/modulos/`.
Para llevarlo a producción:

```bash
npm run prod:modulos -- --validar            # sólo revisa el contenido
npm run prod:modulos                         # crea los módulos que falten (quedan en Borrador)
npm run prod:modulos -- --excluir MOD-02     # igual, pero sin tocar el contenido del MÓD 2
npm run prod:modulos -- --publicar           # además, deja todos los módulos publicados
```

- Un módulo nuevo se crea en **Borrador**: revísalo en el Constructor y publícalo desde ahí.
- Si un módulo ya tiene **progreso de estudiantes**, el script no lo modifica (salvo `--forzar`, que borra ese progreso).
- El MÓD 2 sólo recibe su lección de desafío final si no la tiene; nunca se borra su contenido.
- Los videos de Capi del MÓD 1 están en `public/videos/capi/` y se ven una vez desplegado el código.

### 6.6 Cambios en la base de datos (nuevas columnas o tablas)

1. Edita `prisma/schema.prisma` en tu PC.
2. Ejecuta `npm run db:migrate -- --name descripcion_del_cambio` contra tu base local (Docker).
3. Haz commit de la carpeta `prisma/migrations/` nueva y luego `git push`.
4. El build de Vercel ejecuta `prisma migrate deploy` y la aplica en Neon automáticamente.

### 6.7 Archivos: videos, material y entregas (Vercel Blob)

El docente sube videos y archivos desde el Panel Docente, y los estudiantes suben sus entregas de los hitos.
Todo se guarda en **Vercel Blob** (no en GitHub ni en Neon). Se configura una sola vez:

1. En Vercel abre el proyecto → pestaña **Storage** → **Create** → **Blob**.
2. Ponle un nombre (ej. `lms-archivos`), elige acceso **Public** y conéctalo al proyecto (Production, Preview y Development).
3. Vercel agrega solo la variable `BLOB_READ_WRITE_TOKEN`. Vuelve a publicar: **Deployments → ⋯ → Redeploy**.

Sin ese paso, los botones «Subir» muestran «Falta conectar el almacenamiento de archivos».

- Límites del LMS: videos hasta 500 MB, material hasta 50 MB y entregas hasta 25 MB (`src/lib/archivos.ts`).
- Los archivos tienen una dirección imposible de adivinar. La de cada entrega sólo se muestra a su autor y a los docentes del curso.
- Al quitar un archivo de una píldora, o al reemplazar una entrega, el archivo anterior se borra del almacenamiento.
- Para probar subidas en tu PC, copia `BLOB_READ_WRITE_TOKEN` desde Vercel (Settings → Environment Variables) a tu `.env`.

**Entregas privadas (recomendado).** Con un segundo almacén *privado*, las entregas de los estudiantes no se
pueden abrir con el enlace: sólo las ven su autor y el docente, con la sesión iniciada.

1. En Vercel: **Storage** → **Create** → **Blob**, nombre `lms-entregas`, acceso **Private**.
2. Al conectarlo al proyecto, marca **Add a read-write token env var** y en **Custom Environment Variable Prefix** escribe `BLOB_PRIVADO`.
   Así Vercel crea la variable `BLOB_PRIVADO_READ_WRITE_TOKEN`.
3. Vuelve a publicar (**Deployments → ⋯ → Redeploy**).

Sin ese almacén, las entregas siguen en el almacén público como antes. Las entregas ya subidas se quedan donde están.
Además, el servidor revisa el contenido de cada entrega (un PDF debe ser de verdad un PDF) y rechaza los archivos disfrazados.

### 6.8 Respaldos

Neon guarda historial para restaurar a un momento anterior (*Restore*, 6 horas en el plan gratuito y más en los
pagos). Antes de cambios grandes crea una rama: **Branches → Create branch**. Es una copia instantánea a la que
puedes volver.

---

## 7. Usar un dominio de la universidad (ej. `lms.ucn.cl`)

1. En Vercel: proyecto → **Settings → Domains** → escribe `lms.ucn.cl` → **Add**.
2. Vercel te muestra el registro DNS que hay que crear. Normalmente es:
   | Tipo | Nombre | Valor |
   |---|---|---|
   | `CNAME` | `lms` | `cname.vercel-dns.com` (usa exactamente el valor que muestre Vercel) |
3. Envía ese dato a **TI de la UCN**, que administra el DNS de `ucn.cl`. Cuando lo creen, Vercel emite el certificado
   HTTPS automáticamente y el dominio pasa a **Valid Configuration**.
4. Si después usas Microsoft 365, agrega también la redirect URI con el nuevo dominio (sección 8, paso 3).

No hace falta definir `AUTH_URL` en Vercel. Sólo agrégalo (`AUTH_URL=https://lms.ucn.cl`) si al iniciar sesión te
redirige a otro dominio.

---

## 8. Ingreso con cuentas Microsoft 365 (Entra ID)

Esto lo hace normalmente **TI de la UCN**, porque requiere permisos en el tenant de la universidad. Pásales esta
sección.

1. Entra a <https://entra.microsoft.com> → **Identity → Applications → App registrations → + New registration**.
2. Completa:
   | Campo | Valor |
   |---|---|
   | Name | `LMS Gestión de Capital Humano` |
   | Supported account types | **Accounts in this organizational directory only (Single tenant)** |
   | Redirect URI → Platform | **Web** |
   | Redirect URI → URL | `https://lms-ucn.vercel.app/api/auth/callback/microsoft-entra-id` |
   Pulsa **Register**.
3. En **Authentication → Web → Redirect URIs** agrega una línea por cada dominio que uses, siempre con la ruta exacta
   `/api/auth/callback/microsoft-entra-id`:
   ```
   https://lms-ucn.vercel.app/api/auth/callback/microsoft-entra-id
   https://lms.ucn.cl/api/auth/callback/microsoft-entra-id
   http://localhost:3000/api/auth/callback/microsoft-entra-id      (opcional, para probar en local)
   ```
4. En **Overview** copia el **Application (client) ID** y el **Directory (tenant) ID**.
5. En **Certificates & secrets → Client secrets → + New client secret**, ponle una descripción y una duración
   (máximo 24 meses) y pulsa **Add**. Copia inmediatamente la columna **Value**, no el *Secret ID*: después no se
   vuelve a mostrar.
6. En **Token configuration → + Add optional claim** elige **ID**, marca **email** y pulsa **Add**. Acepta el aviso de
   permisos de Microsoft Graph. Sin este paso, algunas cuentas no envían el correo y el ingreso falla con *AccessDenied*.
7. En **API permissions** debe estar *Microsoft Graph → User.Read (Delegated)*. Si TI exige consentimiento del
   administrador, pulsa **Grant admin consent for …**.
8. En Vercel → **Settings → Environment Variables** agrega:
   | Key | Value |
   |---|---|
   | `AUTH_MICROSOFT_ENTRA_ID_ID` | Application (client) ID |
   | `AUTH_MICROSOFT_ENTRA_ID_SECRET` | el **Value** del secreto |
   | `AUTH_MICROSOFT_ENTRA_ID_ISSUER` | `https://login.microsoftonline.com/<Directory (tenant) ID>/v2.0` |
   | `DOCENTES_EMAILS` | correos que deben entrar como DOCENTE, separados por coma: `prof1@ucn.cl,prof2@ucn.cl` |
9. Ve a **Deployments**, abre el menú **⋯** del último despliegue y elige **Redeploy**. Las variables nuevas sólo se
   aplican al volver a desplegar.
10. En `/login` aparece el botón **Ingresar con Microsoft**. Así se comporta:
    - Los usuarios nuevos se crean como **ESTUDIANTE**, salvo que su correo esté en `DOCENTES_EMAILS`.
    - `DOCENTES_EMAILS` sólo actúa en el **primer** ingreso. Para cambiar el rol de alguien que ya existe usa
      `npm run prod:usuario -- rol --correo … --rol DOCENTE`.
    - Las cuentas creadas con contraseña siguen funcionando. Si el mismo correo entra con Microsoft, se usa la misma
      cuenta y conserva su progreso.
11. Anota la fecha de vencimiento del secreto (paso 5). Al vencer, el botón de Microsoft deja de funcionar hasta que
    TI cree uno nuevo y actualices `AUTH_MICROSOFT_ENTRA_ID_SECRET`.

---

## 9. Errores comunes

| Síntoma o mensaje | Causa | Solución |
|---|---|---|
| Build: `P1012 Environment variable not found: DIRECT_URL` | Falta `DIRECT_URL` en Vercel | Agrégala en *Settings → Environment Variables* (marca Production y Preview) y haz **Redeploy** |
| Build o comando local: `P1001 Can't reach database server` | URL mal copiada, falta `sslmode=require` o el proyecto Neon fue borrado o suspendido | Vuelve a copiar las URL desde **Connect** en Neon. Revisa que no haya espacios ni comillas extra |
| Build: `P3005 The database schema is not empty` | La base tiene tablas creadas sin migraciones (por ejemplo con `prisma db push`) | Usa una base nueva o una rama limpia de Neon y repite el paso 3 |
| Build: `Prisma has detected that this project was built on Vercel, which caches dependencies…` | El cliente de Prisma no se regeneró | Confirma que el Build Command sea `npm run vercel-build` (incluye `prisma generate`) |
| Página *Server error: There is a problem with the server configuration* o log `[auth][error] MissingSecret` | Falta `AUTH_SECRET` | Agrégala y haz **Redeploy** |
| Log `[auth][error] UntrustedHost` | La app corre fuera de Vercel (servidor propio o Docker) | Define `AUTH_TRUST_HOST=true` en ese servidor |
| Al iniciar sesión te manda a `localhost:3000` u otro dominio | `AUTH_URL` con un valor incorrecto | Bórrala en Vercel (no es necesaria) o pon el dominio real, y luego **Redeploy** |
| "Correo o contraseña incorrectos" con datos correctos | El usuario no existe en **esa** base (por ejemplo, se creó en la base local) | `npm run prod:usuario -- listar` y revisa la línea `→ Base de datos:` |
| `prod:seed` dice *La base de datos ya tiene datos* | Es normal: el seed sólo corre una vez en producción | Usa `prod:usuario` para administrar cuentas y el Constructor para el contenido |
| `prod:seed` dice *Define DOCENTE_CORREO…* | Falta `.env.produccion` o le faltan variables | Revisa el paso 3.2 (la contraseña debe tener al menos 10 caracteres) |
| La primera carga del día tarda 1 a 2 s | Neon "despierta" la base suspendida | Es normal en el plan gratuito. `connect_timeout=15` lo cubre |
| Microsoft: `AADSTS50011 … redirect URI … does not match` | Falta la URI exacta en Entra ID | Agrega `https://<dominio>/api/auth/callback/microsoft-entra-id` (sección 8, paso 3) |
| Microsoft: vuelve a `/login` con `error=AccessDenied` | La cuenta no envió el correo | Haz la sección 8, paso 6 (claim `email`) |
| Microsoft: `AADSTS7000215 Invalid client secret` | Copiaste el *Secret ID* en vez del **Value**, o el secreto venció | Crea un secreto nuevo, actualiza la variable y haz **Redeploy** |
| Los videos no cargan | El seed usa un video de muestra (MDN) | Reemplaza la URL de cada cápsula en el Constructor (acepta YouTube, Vimeo o `.mp4` público) |

---

## 10. Planes y costos

| Servicio | Plan gratuito | Cuándo pasar a pago |
|---|---|---|
| **Vercel Hobby** | Gratis, pensado para uso personal o no comercial | Para uso institucional formal, **Pro** (≈ USD 20/mes por miembro) entrega soporte, más límites y equipo |
| **Vercel Blob** | Incluido en Hobby con una cuota mensual de almacenamiento y descarga | Si muchos estudiantes ven videos subidos al LMS, revisa **Storage → Usage**. YouTube (no listado) no consume esa cuota |
| **Neon Free** | 0,5 GB de almacenamiento y la base se suspende tras 5 min sin uso | Con cientos de alumnos simultáneos o si necesitas más historial de respaldo, **Launch** (pago por uso) |

Un módulo con 100 estudiantes ocupa unos pocos MB, así que el plan gratuito alcanza para pilotos y cursos completos.

---

## 11. Checklist de seguridad antes de abrirlo a estudiantes

- [ ] Repositorio en **privado** (GitHub → Settings → General → Danger Zone → *Change visibility*).
- [ ] `AUTH_SECRET` largo y aleatorio, definido sólo en Vercel.
- [ ] `.env` y `.env.produccion` **no** están en GitHub (`git status` no debe mostrarlos).
- [ ] No existen las cuentas demo en producción (`npm run prod:usuario -- listar`).
- [ ] La contraseña del docente tiene 10 caracteres o más y no es la de ejemplo.
- [ ] Almacén privado para entregas conectado (`BLOB_PRIVADO_READ_WRITE_TOKEN`, sección 6.7).

El LMS ya trae: bloqueo de 15 minutos tras 5 contraseñas incorrectas con el mismo correo (sólo el login con
contraseña; el de Microsoft lo protege Microsoft), y notas de los simuladores que sólo se aceptan si la actividad
se abrió en el curso y duró al menos 30 segundos.
- [ ] Videos y lecturas de ejemplo reemplazados por el material real.
- [ ] Revisado con la universidad el tratamiento de datos personales de estudiantes (correo, nombre y progreso).
