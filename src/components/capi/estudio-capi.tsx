"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Headphones, Mic, Pause, Play, Square, Upload, Volume2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CapiAvatar, type ExpresionCapi, type GestoCapi } from "./capi-avatar";
import { AJUSTES_CAPI, PRESETS_VOZ, audioAWav, crearCadenaVoz, medidorVolumen, procesarAudio, type AjustesVoz, type CadenaVoz } from "@/lib/capi-voz";

type Modo = "grabar" | "archivo" | "texto";

const GUION_EJEMPLO =
  "¡Hola! Soy Capi, tu guía en Gestión de Capital Humano. En este módulo vamos a descubrir por qué las personas son el capital más valioso de una organización. ¿Listo para el primer desafío?";

const CONTROLES: { clave: keyof AjustesVoz; nombre: string; min: number; max: number; paso: number; formato: (v: number) => string }[] = [
  { clave: "tono", nombre: "Tono", min: -8, max: 8, paso: 0.5, formato: (v) => `${v > 0 ? "+" : ""}${v} st` },
  { clave: "brillo", nombre: "Brillo", min: -1, max: 1, paso: 0.05, formato: (v) => (v === 0 ? "neutro" : v > 0 ? "brillante" : "cálida") },
  { clave: "coro", nombre: "Coro", min: 0, max: 1, paso: 0.05, formato: (v) => `${Math.round(v * 100)}%` },
  { clave: "eco", nombre: "Sala / eco", min: 0, max: 1, paso: 0.05, formato: (v) => `${Math.round(v * 100)}%` },
  { clave: "robot", nombre: "Robot", min: 0, max: 1, paso: 0.05, formato: (v) => `${Math.round(v * 100)}%` },
  { clave: "radio", nombre: "Radio", min: 0, max: 1, paso: 0.05, formato: (v) => `${Math.round(v * 100)}%` },
];

function formatoTiempo(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

export function EstudioCapi() {
  const [modo, setModo] = useState<Modo>("grabar");
  const [ajustes, setAjustes] = useState<AjustesVoz>(AJUSTES_CAPI);
  const [presetId, setPresetId] = useState("capi");
  const [expresion, setExpresion] = useState<ExpresionCapi>("feliz");
  const [gesto, setGesto] = useState<GestoCapi>("saluda");

  const [original, setOriginal] = useState<AudioBuffer | null>(null);
  const [nombreOriginal, setNombreOriginal] = useState("");
  const [grabando, setGrabando] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [enVivo, setEnVivo] = useState(false);
  const [reproduciendo, setReproduciendo] = useState<"original" | "capi" | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [texto, setTexto] = useState(GUION_EJEMPLO);
  const [voces, setVoces] = useState<SpeechSynthesisVoice[]>([]);
  const [vozNombre, setVozNombre] = useState("");
  const [hablandoTexto, setHablandoTexto] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const analizadorRef = useRef<AnalyserNode | null>(null);
  const medidorRef = useRef<(() => number) | null>(null);
  const fuenteRef = useRef<AudioBufferSourceNode | null>(null);
  const cadenaVivoRef = useRef<{ cadena: CadenaVoz; stream: MediaStream; mic: MediaStreamAudioSourceNode } | null>(null);
  const grabadorRef = useRef<MediaRecorder | null>(null);
  const streamGrabRef = useRef<MediaStream | null>(null);
  const relojRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /** Contexto de audio compartido, con un analizador al final para mover la boca de Capi. */
  const contexto = useCallback(async () => {
    if (!ctxRef.current) {
      const ctx = new AudioContext();
      const an = ctx.createAnalyser();
      an.fftSize = 1024;
      an.connect(ctx.destination);
      ctxRef.current = ctx;
      analizadorRef.current = an;
      medidorRef.current = medidorVolumen(an);
    }
    if (ctxRef.current.state === "suspended") await ctxRef.current.resume();
    return { ctx: ctxRef.current, analizador: analizadorRef.current! };
  }, []);

  const nivelVoz = useCallback(() => (medidorRef.current ? medidorRef.current() : 0), []);

  /* ---------- Voces del navegador ---------- */
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const cargar = () => {
      const todas = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("es"));
      // Primero las voces neuronales ("Natural"/"Online") y las chilenas.
      const puntaje = (v: SpeechSynthesisVoice) => (/natural|online|neural/i.test(v.name) ? 4 : 0) + (/es-cl/i.test(v.lang) ? 2 : 0) + (/es-(mx|us|419)/i.test(v.lang) ? 1 : 0);
      todas.sort((a, b) => puntaje(b) - puntaje(a));
      setVoces(todas);
      setVozNombre((n) => n || todas[0]?.name || "");
    };
    cargar();
    window.speechSynthesis.addEventListener("voiceschanged", cargar);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", cargar);
  }, []);

  /* ---------- Limpieza ---------- */
  const detenerReproduccion = useCallback(() => {
    try {
      fuenteRef.current?.stop();
    } catch {
      /* ya detenida */
    }
    fuenteRef.current = null;
    setReproduciendo(null);
  }, []);

  const detenerVivo = useCallback(() => {
    const v = cadenaVivoRef.current;
    if (v) {
      v.mic.disconnect();
      v.cadena.salida.disconnect();
      v.cadena.detener();
      v.stream.getTracks().forEach((t) => t.stop());
    }
    cadenaVivoRef.current = null;
    setEnVivo(false);
  }, []);

  useEffect(
    () => () => {
      detenerReproduccion();
      detenerVivo();
      streamGrabRef.current?.getTracks().forEach((t) => t.stop());
      if (relojRef.current) clearInterval(relojRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
      void ctxRef.current?.close();
    },
    [detenerReproduccion, detenerVivo],
  );

  /* ---------- Ajustes ---------- */
  const aplicarPreset = (id: string) => {
    const p = PRESETS_VOZ.find((x) => x.id === id);
    if (!p) return;
    setPresetId(id);
    setAjustes(p.ajustes);
  };

  const cambiarAjuste = (clave: keyof AjustesVoz, valor: number) => {
    setPresetId("");
    setAjustes((a) => ({ ...a, [clave]: valor }));
  };

  // En vivo: al cambiar ajustes se reconstruye la cadena sin cortar el micrófono.
  useEffect(() => {
    const v = cadenaVivoRef.current;
    const ctx = ctxRef.current;
    if (!v || !ctx || !analizadorRef.current) return;
    v.mic.disconnect();
    v.cadena.salida.disconnect();
    v.cadena.detener();
    const nueva = crearCadenaVoz(ctx, ajustes);
    v.mic.connect(nueva.entrada);
    nueva.salida.connect(analizadorRef.current);
    v.cadena = nueva;
  }, [ajustes]);

  /* ---------- Grabación ---------- */
  const iniciarGrabacion = async () => {
    setError(null);
    detenerReproduccion();
    detenerVivo();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      streamGrabRef.current = stream;
      const trozos: Blob[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => e.data.size && trozos.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        try {
          const { ctx } = await contexto();
          const datos = await new Blob(trozos, { type: rec.mimeType }).arrayBuffer();
          setOriginal(await ctx.decodeAudioData(datos));
          setNombreOriginal("Grabación");
        } catch {
          setError("No se pudo leer la grabación. Intenta de nuevo.");
        }
      };
      rec.start();
      grabadorRef.current = rec;
      setGrabando(true);
      setSegundos(0);
      relojRef.current = setInterval(() => setSegundos((s) => s + 1), 1000);
    } catch {
      setError("No hay acceso al micrófono. Revisa los permisos del navegador.");
    }
  };

  const detenerGrabacion = () => {
    grabadorRef.current?.stop();
    grabadorRef.current = null;
    setGrabando(false);
    if (relojRef.current) clearInterval(relojRef.current);
  };

  const alternarVivo = async () => {
    if (enVivo) return detenerVivo();
    setError(null);
    detenerReproduccion();
    try {
      const { ctx, analizador } = await contexto();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } });
      const mic = ctx.createMediaStreamSource(stream);
      const cadena = crearCadenaVoz(ctx, ajustes);
      mic.connect(cadena.entrada);
      cadena.salida.connect(analizador);
      cadenaVivoRef.current = { cadena, stream, mic };
      setEnVivo(true);
    } catch {
      setError("No hay acceso al micrófono. Revisa los permisos del navegador.");
    }
  };

  /* ---------- Archivo ---------- */
  const cargarArchivo = async (archivo: File | undefined) => {
    if (!archivo) return;
    setError(null);
    detenerReproduccion();
    try {
      const { ctx } = await contexto();
      setOriginal(await ctx.decodeAudioData(await archivo.arrayBuffer()));
      setNombreOriginal(archivo.name);
    } catch {
      setError("Ese archivo no es un audio compatible (usa MP3, WAV, M4A u OGG).");
    }
  };

  /* ---------- Reproducción ---------- */
  const reproducir = async (cual: "original" | "capi") => {
    if (!original) return;
    detenerReproduccion();
    detenerVivo();
    const { ctx, analizador } = await contexto();
    let buffer = original;
    if (cual === "capi") {
      setProcesando(true);
      buffer = await procesarAudio(original, ajustes);
      setProcesando(false);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(analizador);
    src.onended = () => {
      if (fuenteRef.current === src) {
        fuenteRef.current = null;
        setReproduciendo(null);
      }
    };
    src.start();
    fuenteRef.current = src;
    setReproduciendo(cual);
  };

  const descargar = async () => {
    if (!original) return;
    setProcesando(true);
    try {
      const wav = audioAWav(await procesarAudio(original, ajustes));
      const url = URL.createObjectURL(wav);
      const a = document.createElement("a");
      a.href = url;
      a.download = `capi-${presetId || "personalizada"}.wav`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } finally {
      setProcesando(false);
    }
  };

  /* ---------- Texto con la voz del navegador ---------- */
  const hablarTexto = () => {
    if (!("speechSynthesis" in window)) return setError("Este navegador no tiene voces de lectura.");
    const s = window.speechSynthesis;
    s.cancel();
    if (hablandoTexto) return setHablandoTexto(false);
    const u = new SpeechSynthesisUtterance(texto);
    const voz = voces.find((v) => v.name === vozNombre);
    if (voz) u.voice = voz;
    u.lang = voz?.lang ?? "es-CL";
    u.pitch = Math.min(2, Math.max(0, 1 + ajustes.tono * 0.07));
    u.rate = 1.02;
    u.onend = () => setHablandoTexto(false);
    u.onerror = () => setHablandoTexto(false);
    setHablandoTexto(true);
    s.speak(u);
  };

  const hablando = hablandoTexto || reproduciendo !== null || enVivo;

  return (
    <main className="mx-auto grid w-full max-w-[1400px] flex-1 gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* Escenario */}
      <section className="flex flex-col overflow-hidden rounded-card border border-line bg-white shadow-sm">
        <div className="relative flex flex-1 items-end justify-center bg-[radial-gradient(circle_at_50%_35%,#e8f1ff_0%,#f8fafc_60%,#ffffff_100%)] px-6 pt-6">
          <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-brand shadow-sm">
            {hablando ? "● Hablando" : "En escena"}
          </div>
          <CapiAvatar
            className="h-[min(56vh,460px)] w-auto"
            nivelVoz={hablandoTexto ? undefined : nivelVoz}
            hablando={hablandoTexto}
            expresion={expresion}
            gesto={gesto}
          />
        </div>
        <div className="space-y-3 border-t border-line p-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-lg font-bold">Capi <span className="text-sm font-medium text-muted">· el capibara guía de GCH</span></p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Expresión">
            {(["feliz", "explicando", "pensativo", "sorprendido"] as const).map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setExpresion(e)}
                className={cn("rounded-full border px-3 py-1 text-sm font-medium capitalize", expresion === e ? "border-brand bg-brand-soft text-brand" : "border-line hover:bg-slate-50")}
              >
                {e}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Gesto">
            {([["saluda", "Saluda"], ["senala", "Señala"], ["ninguno", "Brazo abajo"]] as const).map(([g, n]) => (
              <button
                key={g}
                type="button"
                onClick={() => setGesto(g)}
                className={cn("rounded-full border px-3 py-1 text-sm font-medium", gesto === g ? "border-brand bg-brand-soft text-brand" : "border-line hover:bg-slate-50")}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Laboratorio de voz */}
      <section className="space-y-5">
        <div className="rounded-card border border-line bg-white p-4 shadow-sm sm:p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Wand2 className="size-5 text-brand" /> Modulador de voz</h2>
          <p className="mt-1 text-sm text-muted">Elige un estilo y afínalo. Todo se procesa en tu navegador: el audio no se sube a ningún servidor.</p>

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {PRESETS_VOZ.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => aplicarPreset(p.id)}
                className={cn("rounded-xl border p-3 text-left transition-colors", presetId === p.id ? "border-brand bg-brand-softer ring-1 ring-brand" : "border-line hover:border-brand/40")}
              >
                <span className="block text-sm font-bold">{p.nombre}</span>
                <span className="mt-0.5 block text-xs leading-snug text-muted">{p.descripcion}</span>
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {CONTROLES.map((c) => (
              <label key={c.clave} className="block">
                <span className="flex justify-between text-sm font-medium">
                  {c.nombre} <span className="tabular-nums text-muted">{c.formato(ajustes[c.clave])}</span>
                </span>
                <input
                  type="range"
                  min={c.min}
                  max={c.max}
                  step={c.paso}
                  value={ajustes[c.clave]}
                  onChange={(e) => cambiarAjuste(c.clave, Number(e.target.value))}
                  className="mt-1 w-full accent-[var(--color-brand)]"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-card border border-line bg-white shadow-sm">
          <div className="flex border-b border-line" role="tablist">
            {([["grabar", "Graba tu voz", Mic], ["archivo", "Sube un audio", Upload], ["texto", "Escribe un texto", Volume2]] as const).map(([m, n, Icono]) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={modo === m}
                onClick={() => setModo(m)}
                className={cn("flex flex-1 items-center justify-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold", modo === m ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink")}
              >
                <Icono className="size-4" /> <span className="hidden sm:inline">{n}</span>
              </button>
            ))}
          </div>

          <div className="space-y-4 p-4 sm:p-5">
            {modo === "grabar" && (
              <>
                <p className="text-sm text-muted">Lee tu guion con naturalidad; Capi le pone el disfraz. Usa audífonos si quieres escucharte en vivo.</p>
                <div className="flex flex-wrap gap-2">
                  {grabando ? (
                    <Button variant="danger" onClick={detenerGrabacion}><Square className="size-4" /> Detener ({formatoTiempo(segundos)})</Button>
                  ) : (
                    <Button onClick={iniciarGrabacion}><Mic className="size-4" /> Grabar</Button>
                  )}
                  <Button variant={enVivo ? "dark" : "secondary"} onClick={alternarVivo} disabled={grabando}>
                    <Headphones className="size-4" /> {enVivo ? "Apagar voz en vivo" : "Probar en vivo"}
                  </Button>
                </div>
              </>
            )}

            {modo === "archivo" && (
              <>
                <p className="text-sm text-muted">Sube una narración (MP3, WAV, M4A u OGG): tu voz o una voz generada con otra herramienta.</p>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line p-6 text-sm font-semibold text-muted hover:border-brand/50 hover:text-brand">
                  <Upload className="size-5" /> Elegir archivo de audio
                  <input type="file" accept="audio/*" className="sr-only" onChange={(e) => cargarArchivo(e.target.files?.[0])} />
                </label>
              </>
            )}

            {modo === "texto" && (
              <>
                <p className="text-sm text-muted">
                  Vista rápida con las voces instaladas en tu equipo. En Microsoft Edge aparecen voces neuronales chilenas (Catalina, Lorenzo) muy naturales. El tono sigue el control de arriba; los demás efectos aplican a audio grabado o subido.
                </p>
                <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={4} className="w-full rounded-xl border border-line p-3 text-sm focus:border-brand focus:outline-none" />
                <div className="flex flex-wrap items-center gap-2">
                  <select value={vozNombre} onChange={(e) => setVozNombre(e.target.value)} className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-white px-3 text-sm">
                    {voces.length === 0 && <option value="">Voz en español del sistema</option>}
                    {voces.map((v) => (
                      <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                    ))}
                  </select>
                  <Button onClick={hablarTexto} disabled={!texto.trim()}>
                    {hablandoTexto ? <><Square className="size-4" /> Detener</> : <><Play className="size-4" /> Que hable Capi</>}
                  </Button>
                </div>
              </>
            )}

            {modo !== "texto" && original && (
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-sm font-semibold">{nombreOriginal} <span className="font-normal text-muted">· {formatoTiempo(original.duration)}</span></p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={() => (reproduciendo === "original" ? detenerReproduccion() : reproducir("original"))}>
                    {reproduciendo === "original" ? <Pause className="size-4" /> : <Play className="size-4" />} Original
                  </Button>
                  <Button size="sm" loading={procesando && reproduciendo === null} onClick={() => (reproduciendo === "capi" ? detenerReproduccion() : reproducir("capi"))}>
                    {reproduciendo === "capi" ? <Pause className="size-4" /> : <Play className="size-4" />} Voz de Capi
                  </Button>
                  <Button variant="successSoft" size="sm" onClick={descargar} disabled={procesando}>
                    <Download className="size-4" /> Descargar WAV
                  </Button>
                </div>
              </div>
            )}

            {error && <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
          </div>
        </div>
      </section>
    </main>
  );
}
