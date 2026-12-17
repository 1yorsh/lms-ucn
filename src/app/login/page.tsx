import type { Metadata } from "next";
import { BookOpenCheck, LibraryBig, BarChart3, Layers, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { LogoIngenieria, SelloUCN, UCN } from "@/components/ui/marca-ucn";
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
      <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand to-[#002f75] p-12 text-white lg:flex">
        {/* Sello como marca de agua, muy tenue */}
        <SelloUCN className="pointer-events-none absolute -right-40 -bottom-40 size-[560px] opacity-[0.07] grayscale" />

        <div className="relative flex items-center gap-4">
          <Logo className="size-16 shadow-lg shadow-black/20 ring-4 ring-white/15" priority />
          <div className="leading-tight">
            <p className="text-lg font-semibold">{UCN.nombre}</p>
            <p className="mt-0.5 text-sm text-blue-100">LMS · Ingeniería Civil Industrial</p>
          </div>
        </div>

        <div className="relative max-w-md space-y-6">
          <h1 className="text-4xl font-bold leading-tight">Aprende en píldoras, avanza a tu ritmo.</h1>
          <ul className="space-y-4 text-blue-100">
            <li className="flex gap-3"><LibraryBig className="size-5 shrink-0" /> Portafolio de cursos según tu nivel en la malla.</li>
            <li className="flex gap-3"><BookOpenCheck className="size-5 shrink-0" /> Cápsulas de vídeo, lecturas y tareas de práctica con retroalimentación inmediata.</li>
            <li className="flex gap-3"><Layers className="size-5 shrink-0" /> Rutas secuenciales con desafío final por módulo.</li>
            <li className="flex gap-3"><BarChart3 className="size-5 shrink-0" /> Seguimiento docente del avance y rendimiento.</li>
          </ul>
        </div>

        <div className="relative flex items-end justify-between gap-6 border-t border-white/15 pt-6">
          <LogoIngenieria variante="blanco" className="h-14 opacity-90" />
          <p className="text-right text-xs text-blue-200">© {new Date().getFullYear()} {UCN.nombre}</p>
        </div>
      </section>

      <section className="flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Logo className="size-12" priority />
            <div className="leading-tight">
              <p className="font-semibold">{UCN.nombre}</p>
              <p className="text-xs text-muted">LMS · Ingeniería Civil Industrial</p>
            </div>
          </div>
          <p className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
            <ShieldCheck className="size-3.5" aria-hidden /> Plataforma oficial UCN
          </p>
          <h2 className="text-2xl font-bold">Iniciar sesión</h2>
          <p className="mt-1 mb-6 text-sm text-muted">Ingresa con tu correo institucional para continuar.</p>

          <LoginForm callbackUrl={callbackUrl} />

          {entraIdHabilitado && (
            <form action={loginMicrosoft} className="mt-3">
              <input type="hidden" name="callbackUrl" value={callbackUrl ?? "/cursos"} />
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

          <div className="mt-10 flex flex-col items-center gap-2 border-t border-line pt-6 lg:hidden">
            <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">Una iniciativa de</p>
            <LogoIngenieria className="h-10" />
          </div>
        </div>
      </section>
    </main>
  );
}
