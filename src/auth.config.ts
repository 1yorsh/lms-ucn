import type { NextAuthConfig } from "next-auth";
import { RUTA_BASE, conBase, sinBase } from "@/lib/ruta-base";

/**
 * Bajo una ruta como /guanaquero el dominio se comparte con otros proyectos: las cookies llevan
 * nombre propio y sólo se envían a esta ruta, para no chocar con las de ellos ni quedar a su vista.
 */
const nombre = (cookie: string) => `lms${RUTA_BASE.replaceAll("/", "-")}.${cookie}`;
const cookiesPropias = {
  sessionToken: { name: nombre("sesion"), options: { path: RUTA_BASE } },
  callbackUrl: { name: nombre("callback-url"), options: { path: RUTA_BASE } },
  csrfToken: { name: nombre("csrf"), options: { path: RUTA_BASE } },
  pkceCodeVerifier: { name: nombre("pkce"), options: { path: RUTA_BASE } },
  state: { name: nombre("state"), options: { path: RUTA_BASE } },
  nonce: { name: nombre("nonce"), options: { path: RUTA_BASE } },
};

/**
 * Configuración compatible con Edge (sin Prisma ni bcrypt): la usa el middleware
 * para proteger rutas por rol. Los proveedores reales están en src/auth.ts.
 */
export const authConfig = {
  basePath: conBase("/api/auth"),
  pages: { signIn: conBase("/login"), error: conBase("/login") },
  ...(RUTA_BASE ? { cookies: cookiesPropias } : {}),
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const user = auth?.user;
      // Según cómo llegue la petición, nextUrl puede traer la ruta base en pathname o por separado.
      const actual = new URL(nextUrl.href);
      const path = sinBase(actual.pathname);
      const irA = (ruta: string) => new URL(conBase(ruta), actual.origin);
      const pedirLogin = () => {
        const login = irA("/login");
        login.searchParams.set("callbackUrl", actual.href);
        return Response.redirect(login);
      };

      if (path.startsWith("/login")) {
        return user ? Response.redirect(irA("/cursos")) : true;
      }
      // /docente y /admin: aquí sólo se exige sesión. El rol se valida en cada página contra la
      // base de datos (el token del middleware puede tener un rol antiguo tras un cambio).
      if (path.startsWith("/docente") || path.startsWith("/admin")) return user ? true : pedirLogin();
      if (path.startsWith("/curso")) return user ? true : pedirLogin(); // incluye /cursos (portafolio)
      return true;
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id;
      if (token.rol) session.user.rol = token.rol;
      return session;
    },
  },
} satisfies NextAuthConfig;
