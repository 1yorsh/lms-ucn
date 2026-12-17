"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { GraduationCap, Presentation, UserMinus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/toast";
import { Field, Input, Textarea } from "@/components/docente/form-fields";
import { inscribir, quitarInscripcion, type ResultadoInscripcion } from "@/server/actions/inscripciones";
import type { PersonaInscrita } from "@/server/queries/admin";
import { formatFecha } from "@/lib/utils";

const ROL_GLOBAL = { ADMIN: "Admin", DOCENTE: "Docente", ESTUDIANTE: "Estudiante" } as const;

/** Lista de docentes o estudiantes de un curso, con alta por correo y baja. */
export function GestionInscritos({
  cursoId,
  rol,
  personas,
  editable = true,
}: {
  cursoId: number;
  rol: "DOCENTE" | "ESTUDIANTE";
  personas: PersonaInscrita[];
  editable?: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [correos, setCorreos] = useState("");
  const [password, setPassword] = useState("");
  const [resultado, setResultado] = useState<ResultadoInscripcion | null>(null);
  const [confirmar, setConfirmar] = useState<number | null>(null);
  const [filtro, setFiltro] = useState("");
  const esDocente = rol === "DOCENTE";
  const Icono = esDocente ? Presentation : GraduationCap;

  const agregar = () =>
    start(async () => {
      const r = await inscribir({ cursoId, correos, rol, passwordInicial: password || undefined });
      if (!r.ok) return toast(r.error, "error");
      setResultado(r.data);
      if (r.data.agregados.length) {
        toast(`${r.data.agregados.length} ${esDocente ? "docente(s) asignado(s)" : "estudiante(s) inscrito(s)"}.`, "success");
        setCorreos(r.data.noEncontrados.concat(r.data.invalidos).join("\n"));
      } else toast("No hubo cambios.", "info");
      router.refresh();
    });

  const quitar = (id: number) =>
    start(async () => {
      const r = await quitarInscripcion(id);
      setConfirmar(null);
      if (!r.ok) return toast(r.error, "error");
      toast("Quitado del curso.", "success");
      router.refresh();
    });

  const visibles = filtro
    ? personas.filter((p) => (p.nombre + " " + p.correo).toLowerCase().includes(filtro.toLowerCase()))
    : personas;

  return (
    <section className="rounded-card border border-line bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Icono className="size-5 text-brand" aria-hidden /> {esDocente ? "Docentes del curso" : "Estudiantes inscritos"}
          <Badge tone="brand">{personas.length}</Badge>
        </h2>
        {personas.length > 8 && (
          <Input className="max-w-xs" placeholder="Buscar por nombre o correo" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
        )}
      </div>

      <ul className="mt-4 divide-y divide-line">
        {visibles.map((p) => (
          <li key={p.inscripcionId} className="flex flex-wrap items-center gap-3 py-2.5">
            <Avatar nombre={p.nombre} src={null} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {p.nombre} {p.rolGlobal !== rol && <Badge tone="neutral">{ROL_GLOBAL[p.rolGlobal]}</Badge>}
              </p>
              <p className="truncate text-xs text-muted">
                {p.correo} · {p.ultimoAcceso ? `último ingreso ${formatFecha(p.ultimoAcceso)}` : "nunca ha ingresado"}
              </p>
            </div>
            {editable &&
              (confirmar === p.inscripcionId ? (
                <span className="flex gap-2">
                  <Button size="sm" variant="danger" loading={pending} onClick={() => quitar(p.inscripcionId)}>Confirmar</Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmar(null)}>Cancelar</Button>
                </span>
              ) : (
                <Button size="sm" variant="ghost" onClick={() => setConfirmar(p.inscripcionId)} aria-label={`Quitar a ${p.nombre}`}>
                  <UserMinus className="size-4" /> Quitar
                </Button>
              ))}
          </li>
        ))}
        {personas.length === 0 && (
          <li className="py-6 text-center text-sm text-muted">{esDocente ? "Este curso aún no tiene docente asignado." : "Aún no hay estudiantes inscritos."}</li>
        )}
      </ul>

      {editable && (
        <form
          className="mt-5 space-y-3 border-t border-line pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            agregar();
          }}
        >
          <Field
            label={esDocente ? "Asignar docentes (correos)" : "Inscribir estudiantes (correos)"}
            hint="Uno por línea o separados por coma. Puedes pegar una columna completa desde Excel."
          >
            <Textarea
              rows={esDocente ? 2 : 4}
              value={correos}
              onChange={(e) => setCorreos(e.target.value)}
              placeholder={esDocente ? "nombre.apellido@ucn.cl" : "estudiante1@alumnos.ucn.cl\nestudiante2@alumnos.ucn.cl"}
              required
            />
          </Field>
          {!esDocente && (
            <Field label="Contraseña inicial para cuentas nuevas (opcional)" hint="Si un correo no tiene cuenta, se crea con esta contraseña. Si la dejas vacía, esos correos se informan como no registrados.">
              <Input type="text" autoComplete="off" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 8 caracteres" />
            </Field>
          )}
          {esDocente && <p className="text-xs text-muted">La persona debe tener cuenta. Si su rol era Estudiante, pasa a Docente.</p>}
          <Button type="submit" loading={pending}>
            <UserPlus className="size-4" /> {esDocente ? "Asignar docente" : "Inscribir"}
          </Button>
          {resultado && <Resumen r={resultado} />}
        </form>
      )}
    </section>
  );
}

function Resumen({ r }: { r: ResultadoInscripcion }) {
  const filas: [string, string[], string][] = [
    ["Agregados", r.agregados, "text-green-800"],
    ["Cuentas nuevas creadas", r.creados, "text-green-800"],
    ["Pasaron a rol Docente", r.promovidos, "text-brand"],
    ["Ya estaban", r.yaEstaban, "text-muted"],
    ["Sin cuenta (agrega una contraseña inicial o créalos en Usuarios)", r.noEncontrados, "text-amber-800"],
    ["Son docentes del curso: sólo el administrador puede cambiarlos", r.rechazados, "text-amber-800"],
    ["Correos inválidos", r.invalidos, "text-danger"],
  ];
  return (
    <ul className="space-y-1 rounded-lg bg-slate-50 p-3 text-xs">
      {filas
        .filter(([, l]) => l.length)
        .map(([t, l, c]) => (
          <li key={t} className={c}>
            <span className="font-semibold">{t} ({l.length}):</span> {l.join(", ")}
          </li>
        ))}
    </ul>
  );
}
