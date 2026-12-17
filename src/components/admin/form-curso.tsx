"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { Field, Input, Select, Textarea } from "@/components/docente/form-fields";
import { eliminarCurso, guardarCurso } from "@/server/actions/admin";
import { ESTADO_CURSO_LABEL, TEMAS_CURSO, TIPOS_CURSO, slugificar, type EstadoCurso } from "@/lib/catalogo";

export interface CursoEditable {
  id: number;
  slug: string;
  titulo: string;
  descripcion: string | null;
  semestre: number;
  tipo: string;
  tema: string;
  habilidades: string[];
  estado: EstadoCurso;
  modulos: number;
}

const AYUDA_ESTADO: Record<EstadoCurso, string> = {
  Borrador: "Sólo lo ven el administrador y sus docentes (para preparar contenido).",
  Proximamente: "Aparece en el portafolio, pero nadie puede entrar todavía.",
  Abierto: "Los estudiantes inscritos pueden entrar y avanzar.",
};

export function FormCurso({ curso }: { curso: CursoEditable | null }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [titulo, setTitulo] = useState(curso?.titulo ?? "");
  const [slug, setSlug] = useState(curso?.slug ?? "");
  const [descripcion, setDescripcion] = useState(curso?.descripcion ?? "");
  const [semestre, setSemestre] = useState(curso?.semestre ?? 1);
  const [tipo, setTipo] = useState(curso?.tipo ?? "Obligatorio");
  const [tema, setTema] = useState(curso?.tema ?? "general");
  const [habilidades, setHabilidades] = useState(curso?.habilidades.join(", ") ?? "");
  const [estado, setEstado] = useState<EstadoCurso>(curso?.estado ?? "Borrador");
  const [borrar, setBorrar] = useState(false);

  const guardar = () =>
    start(async () => {
      const r = await guardarCurso({
        id: curso?.id,
        titulo,
        slug: slug || slugificar(titulo),
        descripcion,
        semestre,
        tipo,
        tema: tema as keyof typeof TEMAS_CURSO,
        habilidades,
        estado,
      });
      if (!r.ok) return toast(r.error, "error");
      toast(curso ? "Curso actualizado." : "Curso creado. Ahora asigna su docente.", "success");
      if (!curso) router.push(`/admin/cursos/${r.data.id}`);
      else router.refresh();
    });

  const eliminar = () =>
    start(async () => {
      const r = await eliminarCurso(curso!.id);
      if (!r.ok) return toast(r.error, "error");
      toast("Curso eliminado.", "success");
      router.push("/admin");
    });

  return (
    <form
      className="space-y-4 rounded-card border border-line bg-white p-5"
      onSubmit={(e) => {
        e.preventDefault();
        guardar();
      }}
    >
      <h2 className="text-lg font-bold">{curso ? "Datos del curso" : "Nuevo curso"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre del curso">
          <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej. Organización Digital" required minLength={3} />
        </Field>
        <Field label="Identificador en la URL" hint={`Se verá como /curso?c=${slug || slugificar(titulo) || "…"}`}>
          <Input value={slug} onChange={(e) => setSlug(slugificar(e.target.value))} placeholder={slugificar(titulo) || "organizacion-digital"} />
        </Field>
      </div>
      <Field label="Descripción">
        <Textarea rows={3} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Semestre de la malla">
          <Select value={semestre} onChange={(e) => setSemestre(Number(e.target.value))}>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n}.º semestre</option>
            ))}
          </Select>
        </Field>
        <Field label="Tipo">
          <Select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            {TIPOS_CURSO.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </Field>
        <Field label="Color de la ficha">
          <Select value={tema} onChange={(e) => setTema(e.target.value)}>
            {Object.entries(TEMAS_CURSO).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Habilidades (separadas por coma)">
        <Input value={habilidades} onChange={(e) => setHabilidades(e.target.value)} placeholder="Liderazgo, Trabajo en equipo" />
      </Field>
      <Field label="Estado" hint={AYUDA_ESTADO[estado]}>
        <Select value={estado} onChange={(e) => setEstado(e.target.value as EstadoCurso)}>
          {(Object.keys(ESTADO_CURSO_LABEL) as EstadoCurso[]).map((k) => (
            <option key={k} value={k}>{ESTADO_CURSO_LABEL[k]}</option>
          ))}
        </Select>
      </Field>

      <div className="flex flex-wrap items-center gap-2 pt-2">
        <Button type="submit" loading={pending}>
          <Save className="size-4" /> {curso ? "Guardar cambios" : "Crear curso"}
        </Button>
        {curso &&
          (borrar ? (
            <>
              <Button type="button" variant="danger" loading={pending} onClick={eliminar}>Sí, eliminar el curso</Button>
              <Button type="button" variant="ghost" onClick={() => setBorrar(false)}>Cancelar</Button>
            </>
          ) : (
            <Button
              type="button"
              variant="dangerSoft"
              className="ml-auto"
              disabled={curso.modulos > 0}
              title={curso.modulos > 0 ? "Sólo se pueden eliminar cursos sin módulos" : undefined}
              onClick={() => setBorrar(true)}
            >
              <Trash2 className="size-4" /> Eliminar curso
            </Button>
          ))}
      </div>
    </form>
  );
}
