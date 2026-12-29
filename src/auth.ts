import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";
import type { Provider } from "next-auth/providers";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authConfig } from "./auth.config";
import { limpiarFallos, minutosBloqueado, registrarFallo } from "@/server/services/limite-login";

const credencialesSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

class CredencialesInvalidas extends CredentialsSignin {
  code = "credenciales_invalidas";
}

/** Demasiados intentos fallidos con el mismo correo: se espera unos minutos. */
class CorreoBloqueado extends CredentialsSignin {
  code = "bloqueado";
}

const providers: Provider[] = [
  Credentials({
    name: "Correo institucional",
    credentials: { email: { label: "Correo" }, password: { label: "Contraseña", type: "password" } },
    async authorize(raw) {
      const parsed = credencialesSchema.safeParse(raw);
      if (!parsed.success) throw new CredencialesInvalidas();

      const correo = parsed.data.email;
      if ((await minutosBloqueado(correo)) > 0) throw new CorreoBloqueado();

      const usuario = await prisma.usuario.findUnique({ where: { correo } });
      // También se cuentan los correos que no existen, para no revelar cuáles son reales.
      const ok = !!usuario?.passwordHash && (await bcrypt.compare(parsed.data.password, usuario.passwordHash));
      if (!usuario || !ok) {
        throw (await registrarFallo(correo)) ? new CorreoBloqueado() : new CredencialesInvalidas();
      }
      await limpiarFallos(correo);

      await prisma.usuario.update({ where: { id: usuario.id }, data: { ultimoAcceso: new Date() } });
      return { id: usuario.id, name: usuario.nombre, email: usuario.correo, image: usuario.avatarUrl, rol: usuario.rol };
    },
  }),
];

// Opcional: cuentas Microsoft 365 de la universidad (mismo tenant que el prototipo Power Apps).
export const entraIdHabilitado = !!process.env.AUTH_MICROSOFT_ENTRA_ID_ID;
if (entraIdHabilitado) providers.push(MicrosoftEntraID);

// Opcional: cuentas Google de la universidad (Google Workspace).
export const googleHabilitado = !!process.env.AUTH_GOOGLE_ID;
if (googleHabilitado) providers.push(Google({ authorization: { params: { scope: "openid email profile", prompt: "select_account" } } }));

const lista = (v: string | undefined) => (v ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
const docentesPorCorreo = lista(process.env.DOCENTES_EMAILS);
/** Sólo entran con Google los correos de estos dominios: cualquiera puede tener una cuenta de Google. */
const dominiosGoogle = lista(process.env.DOMINIOS_GOOGLE || "ucn.cl,alumnos.ucn.cl");

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      if (account?.provider === "credentials") return true;
      const correo = user.email?.toLowerCase();
      if (!correo) return false;
      if (account?.provider === "google" && (profile?.email_verified !== true || !dominiosGoogle.includes(correo.split("@")[1]))) return false;
      await prisma.usuario.upsert({
        where: { correo },
        update: { ultimoAcceso: new Date(), nombre: user.name ?? undefined },
        create: {
          correo,
          nombre: user.name ?? correo,
          rol: docentesPorCorreo.includes(correo) ? "DOCENTE" : "ESTUDIANTE",
          ultimoAcceso: new Date(),
        },
      });
      return true;
    },
    async jwt({ token, user, account }) {
      if (user && account) {
        if (account.provider === "credentials") {
          token.id = user.id!;
          token.rol = user.rol ?? "ESTUDIANTE";
        } else if (user.email) {
          const db = await prisma.usuario.findUnique({ where: { correo: user.email.toLowerCase() } });
          if (db) {
            token.id = db.id;
            token.rol = db.rol;
            token.name = db.nombre;
          }
        }
      } else if (token.id) {
        // Sesión ya iniciada: el rol se relee de la base para que un cambio hecho por el
        // administrador aplique de inmediato (y una cuenta eliminada pierda el acceso).
        const db = await prisma.usuario.findUnique({ where: { id: token.id }, select: { rol: true, nombre: true } });
        if (!db) return null;
        token.rol = db.rol;
        token.name = db.nombre;
      }
      return token;
    },
  },
});
