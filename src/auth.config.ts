import type { NextAuthConfig } from "next-auth";

/**
 * Configuración compatible con Edge (sin Prisma ni bcrypt): la usa el middleware
 * para proteger rutas por rol. Los proveedores reales están en src/auth.ts.
 */
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const user = auth?.user;
      const path = nextUrl.pathname;

      if (path.startsWith("/login")) {
        return user ? Response.redirect(new URL("/cursos", nextUrl)) : true;
      }
      // /docente y /admin: aquí sólo se exige sesión. El rol se valida en cada página contra la
      // base de datos (el token del middleware puede tener un rol antiguo tras un cambio).
      if (path.startsWith("/docente") || path.startsWith("/admin")) return !!user; // → /login?callbackUrl=...
      if (path.startsWith("/curso")) return !!user; // incluye /cursos (portafolio)
      return true;
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id;
      if (token.rol) session.user.rol = token.rol;
      return session;
    },
  },
} satisfies NextAuthConfig;
