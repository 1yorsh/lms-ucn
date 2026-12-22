"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { upload } from "@vercel/blob/client";
import { ArrowLeft, Clapperboard, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BotonSubir, carpetaDestino } from "@/components/ui/subir-archivo";
import { useToast } from "@/components/ui/toast";
import { Field, Input, Select, Textarea, Toggle } from "@/components/docente/form-fields";
import { ACCEPT_IMAGEN, ACCEPT_VIDEO_TUTORIAL, MAX_IMAGEN, MAX_VIDEO } from "@/lib/archivos";
import { capturarVideo } from "@/lib/capturar-video";
import { formatTiempo } from "@/lib/intro";
import { GRUPOS, IDS_TAB, TABS_TUTORIAL, type GrupoTutorial, type Tutorial } from "@/lib/tutoriales";
import { guardarTutorial } from "@/server/actions/tutoriales";

const PORTADA = { tipo: "tutorial" } as const;

export function FormTutorial({ tutorial }: { tutorial: Tutorial | null }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [titulo, setTitulo] = useState(tutorial?.titulo ?? "");
  const [resumen, setResumen] = useState(tutorial?.resumen ?? "");
  const [grupo, setGrupo] = useState<GrupoTutorial>(tutorial?.grupo ?? "crear");
  const [tab, setTab] = useState<Tutorial["tab"]>(tutorial?.tab ?? "constructor");
  const [pasos, setPasos] = useState(tutorial?.pasos.join("\n") ?? "");
  const [nota, setNota] = useState(tutorial?.nota ?? "");
  const [visible, setVisible] = useState(tutorial?.visible ?? true);
  const [video, setVideo] = useState({ url: tutorial?.videoUrl ?? "", duracionSeg: tutorial?.duracionSeg ?? 0 });
  const [portada, setPortada] = useState(tutorial?.portadaUrl ?? null);
  const [subiendo, setSubiendo] = useState(false);
  const captura = useRef<ReturnType<typeof capturarVideo> | null>(null);

  /** Con el video ya arriba, sube también la portada sacada del propio video. */
  const alSubirVideo = async (url: string) => {
    const { duracionSeg, portada: imagen } = (await captura.current) ?? { duracionSeg: 0, portada: null };
    let nueva: string | null = null;
    if (imagen) {
      nueva = await upload(carpetaDestino(PORTADA) + imagen.name, imagen, { access: "public", handleUploadUrl: "/api/subir", clientPayload: JSON.stringify(PORTADA) })
        .then((b) => b.url)
        .catch(() => null);
    }
    setVideo({ url, duracionSeg });
    setPortada(nueva);
    setSubiendo(false);
    toast(nueva ? "Video subido. Recuerda guardar." : "Video subido, pero sin portada. Puedes subir una imagen. Recuerda guardar.", "success");
  };
  const alFallar = (m: string) => {
    setSubiendo(false);
    toast(m, "error");
  };

  const guardar = () =>
    start(async () => {
      const r = await guardarTutorial({
        id: tutorial?.id, titulo, resumen, grupo, tab, nota, visible,
        pasos: pasos.split("\n").map((p) => p.trim()).filter(Boolean),
        videoUrl: video.url, duracionSeg: video.duracionSeg, portadaUrl: portada,
      });
      if (!r.ok) return toast(r.error, "error");
      toast(tutorial ? "Tutorial actualizado." : "Tutorial creado.", "success");
      router.push("/admin?tab=tutoriales");
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        guardar();
      }}
    >
      <Link href="/admin?tab=tutoriales" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
        <ArrowLeft className="size-4" /> Tutoriales
      </Link>
      <h2 className="mt-2 text-2xl font-bold">{tutorial ? tutorial.titulo : "Nuevo tutorial"}</h2>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-4 rounded-card border border-line bg-white p-5">
          <Field label="Título">
            <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej. Corregir las entregas de un hito" required minLength={3} maxLength={120} />
          </Field>
          <Field label="Resumen (una frase)">
            <Input value={resumen} onChange={(e) => setResumen(e.target.value)} placeholder="Qué aprenderá el docente con este video" maxLength={200} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Grupo">
              <Select value={grupo} onChange={(e) => setGrupo(e.target.value as GrupoTutorial)}>
                {GRUPOS.map((g) => <option key={g.id} value={g.id}>{g.titulo}</option>)}
              </Select>
            </Field>
            <Field label="Pestaña donde se practica" hint={grupo === "inicio" ? undefined : "El video también aparecerá como ayuda en esa pestaña."}>
              <Select value={tab} onChange={(e) => setTab(e.target.value as Tutorial["tab"])}>
                {IDS_TAB.map((t) => <option key={t} value={t}>{TABS_TUTORIAL[t].nombre}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Pasos por escrito (opcional)" hint="Escribe un paso por línea. Los números se agregan solos.">
            <Textarea rows={7} value={pasos} onChange={(e) => setPasos(e.target.value)} placeholder={"Abre la pestaña Entregas.\nElige el hito que quieres corregir."} />
          </Field>
          <Field label="Nota (opcional)" hint="Aviso amarillo bajo el video. Úsala si algo cambió después de grabarlo.">
            <Textarea rows={2} value={nota} onChange={(e) => setNota(e.target.value)} maxLength={400} />
          </Field>
        </div>

        <div className="space-y-4 rounded-card border border-line bg-white p-5">
          {video.url ? (
            <video key={video.url} src={video.url} poster={portada ?? undefined} controls playsInline preload="metadata" className="aspect-video w-full rounded-lg bg-slate-900" />
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg bg-slate-100 text-sm text-muted">
              <Clapperboard className="size-8" strokeWidth={1.5} aria-hidden /> Aún no hay video
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <BotonSubir
              destino={{ tipo: "tutorial", video: true }} accept={ACCEPT_VIDEO_TUTORIAL} max={MAX_VIDEO}
              variant={video.url ? "secondary" : "primary"} disabled={pending || subiendo}
              onElegido={(f) => { setSubiendo(true); captura.current = capturarVideo(f); }}
              onSubido={(a) => alSubirVideo(a.url)} onError={alFallar}
            >
              {video.url ? "Reemplazar video" : "Subir video"}
            </BotonSubir>
            {video.url && (
              <BotonSubir
                destino={PORTADA} accept={ACCEPT_IMAGEN} max={MAX_IMAGEN} disabled={pending || subiendo}
                onElegido={() => setSubiendo(true)}
                onSubido={(a) => { setPortada(a.url); setSubiendo(false); toast("Portada subida. Recuerda guardar.", "success"); }} onError={alFallar}
              >
                Cambiar portada
              </BotonSubir>
            )}
          </div>
          <p className="text-xs text-muted">
            {video.duracionSeg > 0 && <>Duración: {formatTiempo(video.duracionSeg)}. </>}
            Formato MP4 o WebM, hasta 500 MB. La duración y la portada se sacan del video.
          </p>
          <div className="border-t border-line pt-4">
            <Toggle checked={visible} onChange={setVisible} label="Visible para los docentes" hint="Apágalo para esconderlo sin perder nada." />
          </div>
          <Button type="submit" size="lg" className="w-full" loading={pending} disabled={!video.url || subiendo}>
            <Save className="size-4" /> {tutorial ? "Guardar cambios" : "Crear tutorial"}
          </Button>
        </div>
      </div>
    </form>
  );
}
