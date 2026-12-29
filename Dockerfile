# LMS UCN. Dos imágenes desde un mismo archivo:
#   herramientas  prepara la base de datos y administra usuarios desde la terminal
#   app           el sitio web, sin herramientas de desarrollo y sin privilegios de root
# Alpine ya trae las bibliotecas de OpenSSL que usa Prisma: no hace falta instalar paquetes del sistema.
FROM node:22-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS dependencias
COPY package.json package-lock.json ./
COPY prisma/schema.prisma prisma/schema.prisma
RUN npm ci --no-audit --no-fund

FROM dependencias AS herramientas
COPY tsconfig.json ./
COPY prisma prisma
COPY scripts scripts
COPY src src
COPY public/actividades public/actividades
USER node
CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx prisma/seed.ts --produccion --si-vacia --publicado"]

FROM dependencias AS compilacion
# Se fijan al compilar: si cambian, hay que repetir `docker compose build`.
ARG RUTA_BASE=""
ARG AUTH_URL=""
ENV SALIDA_DOCKER=1 NEXT_PUBLIC_ALMACEN=local
COPY . .
RUN RUTA_BASE="$RUTA_BASE" AUTH_URL="$AUTH_URL" npm run build

FROM base AS app
ARG RUTA_BASE=""
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 ARCHIVOS_DIR=/datos/archivos RUTA_BASE=$RUTA_BASE
RUN mkdir -p /datos/archivos && chown -R node:node /datos
COPY --from=compilacion --chown=node:node /app/.next/standalone ./
COPY --from=compilacion --chown=node:node /app/.next/static ./.next/static
COPY --chown=node:node public ./public
COPY docker/servidor.cjs docker/salud.cjs ./docker/
USER node
VOLUME /datos/archivos
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD ["node", "docker/salud.cjs"]
CMD ["node", "--require", "./docker/servidor.cjs", "server.js"]
