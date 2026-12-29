"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { signIn, signOut } from "@/auth";
import { conBase, sinBase } from "@/lib/ruta-base";
import { BLOQUEO_MIN, MAX_FALLOS } from "@/server/services/limite-login";

export type LoginState = { error?: string; email?: string } | undefined;

/** Sólo redirige dentro de la app (evita open redirects): conserva ruta y query. */
const destinoSeguro = (v: FormDataEntryValue | null) => {
  const s = typeof v === "string" ? v : "";
  try {
    const u = new URL(s, "http://local");
    const ruta = sinBase(u.pathname);
    return conBase(ruta.startsWith("/") && !ruta.startsWith("//") && ruta !== "/login" ? ruta + u.search : "/cursos");
  } catch {
    return conBase("/cursos");
  }
};

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: destinoSeguro(formData.get("callbackUrl")),
    });
  } catch (e) {
    if (e instanceof AuthError) {
      const bloqueado = e instanceof CredentialsSignin && e.code === "bloqueado";
      return {
        error: bloqueado
          ? `Hubo ${MAX_FALLOS} intentos fallidos con este correo. Por seguridad, espera ${BLOQUEO_MIN} minutos antes de volver a intentarlo.`
          : e.type === "CredentialsSignin"
            ? "Correo o contraseña incorrectos."
            : "No se pudo iniciar sesión. Inténtalo de nuevo.",
        email: String(formData.get("email") ?? ""), // React 19 reinicia el formulario: conservamos el correo
      };
    }
    throw e; // NEXT_REDIRECT
  }
}

export async function loginMicrosoft(formData: FormData) {
  await signIn("microsoft-entra-id", { redirectTo: destinoSeguro(formData.get("callbackUrl")) });
}

export async function loginGoogle(formData: FormData) {
  await signIn("google", { redirectTo: destinoSeguro(formData.get("callbackUrl")) });
}

export async function logoutAction() {
  await signOut({ redirectTo: conBase("/login") });
}
