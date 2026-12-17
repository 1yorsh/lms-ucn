"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { KeyRound, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { Field, Input, Select } from "@/components/docente/form-fields";
import { cambiarRol, crearUsuario, restablecerPassword } from "@/server/actions/admin";
import type { UsuarioAdmin } from "@/server/queries/admin";
import { formatFecha } from "@/lib/utils";

type Rol = UsuarioAdmin["rol"];
const ROLES: { valor: Rol; label: string; ayuda: string }[] = [
  { valor: "ADMIN", label: "Administrador", ayuda: "Crea cursos, asigna docentes y gestiona usuarios." },
  { valor: "DOCENTE", label: "Docente", ayuda: "Gestiona los cursos que tiene asignados." },
  { valor: "ESTUDIANTE", label: "Estudiante", ayuda: "Ve los cursos en que está inscrito." },
];
const TONO = { ADMIN: "danger", DOCENTE: "brand", ESTUDIANTE: "neutral" } as const;

export function TablaUsuarios({ usuarios, yo }: { usuarios: UsuarioAdmin[]; yo: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [filtro, setFiltro] = useState("");
  const [rolFiltro, setRolFiltro] = useState<Rol | "todos">("todos");
  const [claveDe, setClaveDe] = useState<string | null>(null);
  const [clave, setClave] = useState("");
  const [nuevo, setNuevo] = useState({ nombre: "", correo: "", rol: "ESTUDIANTE" as Rol, password: "" });

  const correr = (fn: () => Promise<{ ok: boolean; error?: string }>, ok: string, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return toast(r.error ?? "Error", "error");
      toast(ok, "success");
      after?.();
      router.refresh();
    });

  const visibles = usuarios.filter(
    (u) =>
      (rolFiltro === "todos" || u.rol === rolFiltro) &&
      (!filtro || (u.nombre + " " + u.correo).toLowerCase().includes(filtro.toLowerCase())),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section className="rounded-card border border-line bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="mr-auto text-lg font-bold">Usuarios ({usuarios.length})</h2>
          <Select className="w-40" value={rolFiltro} onChange={(e) => setRolFiltro(e.target.value as Rol | "todos")}>
            <option value="todos">Todos los roles</option>
            {ROLES.map((r) => (
              <option key={r.valor} value={r.valor}>{r.label}</option>
            ))}
          </Select>
          <Input className="max-w-xs" placeholder="Buscar por nombre o correo" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-muted">
              <tr className="border-b border-line">
                <th className="py-2 pr-3 font-semibold">Persona</th>
                <th className="py-2 pr-3 font-semibold">Rol</th>
                <th className="py-2 pr-3 font-semibold">Cursos</th>
                <th className="py-2 pr-3 font-semibold">Último ingreso</th>
                <th className="py-2 font-semibold"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visibles.map((u) => (
                <tr key={u.id} className="align-top">
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold">{u.nombre}</p>
                    <p className="text-xs text-muted">{u.correo}</p>
                  </td>
                  <td className="py-2.5 pr-3">
                    {u.id === yo ? (
                      <Badge tone={TONO[u.rol]}>{ROLES.find((r) => r.valor === u.rol)?.label} (tú)</Badge>
                    ) : (
                      <Select
                        aria-label={`Rol de ${u.nombre}`}
                        className="h-8 w-36"
                        value={u.rol}
                        disabled={pending}
                        onChange={(e) => correr(() => cambiarRol(u.id, e.target.value), `${u.nombre} ahora es ${ROLES.find((r) => r.valor === e.target.value)?.label}.`)}
                      >
                        {ROLES.map((r) => (
                          <option key={r.valor} value={r.valor}>{r.label}</option>
                        ))}
                      </Select>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 text-xs">
                    {u.cursos.length
                      ? u.cursos.map((c) => (
                          <span key={c.titulo} className="block">
                            {c.titulo} <span className="text-muted">({c.rol === "DOCENTE" ? "docente" : "estudiante"})</span>
                          </span>
                        ))
                      : <span className="text-muted">Sin cursos</span>}
                  </td>
                  <td className="py-2.5 pr-3 text-xs text-muted">{u.ultimoAcceso ? formatFecha(u.ultimoAcceso) : "Nunca"}</td>
                  <td className="py-2.5 text-right">
                    {claveDe === u.id ? (
                      <form
                        className="flex justify-end gap-1"
                        onSubmit={(e) => {
                          e.preventDefault();
                          correr(() => restablecerPassword(u.id, clave), "Contraseña actualizada.", () => { setClaveDe(null); setClave(""); });
                        }}
                      >
                        <Input className="h-8 w-36" type="text" autoComplete="off" minLength={8} required placeholder="Nueva contraseña" value={clave} onChange={(e) => setClave(e.target.value)} />
                        <Button size="sm" loading={pending}>OK</Button>
                        <Button size="sm" type="button" variant="ghost" onClick={() => setClaveDe(null)}>×</Button>
                      </form>
                    ) : (
                      <Button size="sm" variant="ghost" onClick={() => { setClaveDe(u.id); setClave(""); }} title="Cambiar contraseña">
                        <KeyRound className="size-4" /> <span className="hidden xl:inline">Contraseña</span>
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <form
        className="h-fit space-y-3 rounded-card border border-line bg-white p-5"
        onSubmit={(e) => {
          e.preventDefault();
          correr(() => crearUsuario(nuevo), `Cuenta creada para ${nuevo.correo}.`, () => setNuevo({ nombre: "", correo: "", rol: "ESTUDIANTE", password: "" }));
        }}
      >
        <h2 className="flex items-center gap-2 text-lg font-bold"><UserPlus className="size-5 text-brand" /> Crear cuenta</h2>
        <Field label="Nombre completo"><Input required minLength={3} value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} /></Field>
        <Field label="Correo"><Input type="email" required value={nuevo.correo} onChange={(e) => setNuevo({ ...nuevo, correo: e.target.value })} /></Field>
        <Field label="Rol" hint={ROLES.find((r) => r.valor === nuevo.rol)?.ayuda}>
          <Select value={nuevo.rol} onChange={(e) => setNuevo({ ...nuevo, rol: e.target.value as Rol })}>
            {ROLES.map((r) => (
              <option key={r.valor} value={r.valor}>{r.label}</option>
            ))}
          </Select>
        </Field>
        <Field label="Contraseña inicial" hint="Mínimo 8 caracteres. Compártela con la persona por un canal seguro.">
          <Input type="text" autoComplete="off" required minLength={8} value={nuevo.password} onChange={(e) => setNuevo({ ...nuevo, password: e.target.value })} />
        </Field>
        <Button type="submit" loading={pending} className="w-full">Crear cuenta</Button>
        <p className="text-xs text-muted">Después, asígnala a un curso desde la pestaña Cursos.</p>
      </form>
    </div>
  );
}
