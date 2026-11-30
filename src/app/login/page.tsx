import type { Metadata } from "next";
import { BookOpenCheck, BarChart3, Layers } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { entraIdHabilitado } from "@/auth";
import { LoginForm } from "./login-form";
import { loginMicrosoft } from "./actions";

export const metadata: Metadata = { title: "Iniciar sesión" };

const DEMO = [
  { rol: "Docente", correo: "docente@ucn.cl" },
  { rol: "Estudiante", correo: "valentina.rojas@alumnos.ucn.cl" },
  { rol: "Estudiante", correo: "ejemplo.estudiante@alumnos.ucn.cl" },
];

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;
  const mostrarDemo = process.env.NODE_ENV !== "production" || process.env.MOSTRAR_CUENTAS_DEMO === "true";

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-brand to-[#002f75] p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <Logo className="bg-white/15 text-white ring-white/20" />
          <span className="font-semibold">LMS · Gestión de Capital Humano</span>
        </div>
        <div className="max-w-md space-y-6">
          <h1 className="text-4xl font-bold leading-tight">Aprende en píldoras, avanza a tu ritmo.</h1>
          <ul className="space-y-4 text-blue-100">
            <li className="flex gap-3"><BookOpenCheck className="size-5 shrink-0" /> Cápsulas de vídeo, lecturas y tareas de práctica con retroalimentación inmediata.</li>
            <li className="flex gap-3"><Layers className="size-5 shrink-0" /> Rutas secuenciales con desafío final por módulo.</li>
            <li className="flex gap-3"><BarChart3 className="size-5 shrink-0" /> Seguimiento docente del avance y rendimiento.</li>
          </ul>
        </div>
        <p className="text-xs text-blue-200">Universidad Católica del Norte</p>
      </section>

      <section className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h2 className="text-2xl font-bold">Iniciar sesión</h2>
          <p className="mt-1 mb-6 text-sm text-muted">Ingresa con tu correo institucional para continuar.</p>

          <LoginForm callbackUrl={callbackUrl} />

          {entraIdHabilitado && (
            <form action={loginMicrosoft} className="mt-3">
              <input type="hidden" name="callbackUrl" value={callbackUrl ?? "/curso"} />
              <button className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-line bg-white text-sm font-semibold hover:bg-slate-50">
                <svg viewBox="0 0 23 23" className="size-4" aria-hidden><path fill="#f35325" d="M1 1h10v10H1z"/><path fill="#81bc06" d="M12 1h10v10H12z"/><path fill="#05a6f0" d="M1 12h10v10H1z"/><path fill="#ffba08" d="M12 12h10v10H12z"/></svg>
                Ingresar con Microsoft
              </button>
            </form>
          )}

          {mostrarDemo && (
            <div className="mt-8 rounded-xl border border-line bg-white p-4 text-xs">
              <p className="mb-2 font-semibold text-ink">Cuentas de prueba (contraseña <code className="rounded bg-slate-100 px-1">Lms2026!</code>)</p>
              <ul className="space-y-1 text-muted">
                {DEMO.map((d) => (
                  <li key={d.correo} className="flex justify-between gap-2"><span className="truncate">{d.correo}</span><span className="font-medium text-slate-500">{d.rol}</span></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
