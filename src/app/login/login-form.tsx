"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Mail, Lock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loginAction } from "./actions";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  const [ver, setVer] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? "/cursos"} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink">Correo institucional</span>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            name="email"
            type="email"
            key={state?.email}
            defaultValue={state?.email}
            required
            autoComplete="email"
            placeholder="nombre@alumnos.ucn.cl"
            className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
          />
        </div>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink">Contraseña</span>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            name="password"
            type={ver ? "text" : "password"}
            required
            autoComplete="current-password"
            className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-10 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
          />
          <button type="button" onClick={() => setVer((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-muted hover:text-ink" aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"}>
            {ver ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </label>
      {state?.error && (
        <p className="flex items-center gap-2 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          <AlertCircle className="size-4" /> {state.error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" loading={pending}>
        Iniciar sesión
      </Button>
    </form>
  );
}
