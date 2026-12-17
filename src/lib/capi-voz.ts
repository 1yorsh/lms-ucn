/**
 * Modulador de voz de Capi (Web Audio API, sin servicios externos).
 *
 * Cadena: filtro de graves → cambio de tono → timbre (EQ) → robot (modulador de anillo)
 *         → coro → radio (saturación + banda telefónica) → compresor → eco/sala → salida.
 *
 * La misma cadena sirve en vivo (AudioContext) y para exportar (OfflineAudioContext).
 */

export interface AjustesVoz {
  /** Semitonos: positivo = más agudo. */
  tono: number;
  /** -1 (más cálida) a 1 (más brillante). */
  brillo: number;
  /** 0 a 1: duplica la voz con un leve desfase (voz "animada"). */
  coro: number;
  /** 0 a 1: sonido de sala/eco. */
  eco: number;
  /** 0 a 1: efecto robot. */
  robot: number;
  /** 0 a 1: efecto radio/teléfono. */
  radio: number;
}

export interface PresetVoz {
  id: string;
  nombre: string;
  descripcion: string;
  ajustes: AjustesVoz;
}

export const PRESETS_VOZ: PresetVoz[] = [
  { id: "capi", nombre: "Capi", descripcion: "La voz oficial: cálida, cercana y un poco más aguda.", ajustes: { tono: 3, brillo: 0.35, coro: 0.25, eco: 0.15, robot: 0, radio: 0 } },
  { id: "capi-energia", nombre: "Capi con energía", descripcion: "Más agudo y brillante, para saludos y celebraciones.", ajustes: { tono: 5, brillo: 0.6, coro: 0.35, eco: 0.12, robot: 0, radio: 0 } },
  { id: "narrador", nombre: "Narrador", descripcion: "Voz grave y envolvente para introducir casos.", ajustes: { tono: -3, brillo: -0.2, coro: 0.1, eco: 0.35, robot: 0, radio: 0 } },
  { id: "radio", nombre: "Capi en la radio", descripcion: "Como un programa radial: ideal para noticias del curso.", ajustes: { tono: 2, brillo: 0.2, coro: 0, eco: 0.05, robot: 0, radio: 0.85 } },
  { id: "robot", nombre: "Capi robot", descripcion: "Voz digital para hablar de IA y tecnología.", ajustes: { tono: 1, brillo: 0.3, coro: 0.2, eco: 0.1, robot: 0.7, radio: 0 } },
  { id: "natural", nombre: "Natural pulida", descripcion: "Tu voz sin disfraz, solo limpia y con más presencia.", ajustes: { tono: 0, brillo: 0.2, coro: 0, eco: 0.05, robot: 0, radio: 0 } },
];

export const AJUSTES_CAPI = PRESETS_VOZ[0].ajustes;

/* ---------- Cambio de tono por líneas de retardo (sin alterar la duración) ---------- */

const VENTANA = 0.1; // s
const FUNDIDO = 0.05; // s

function bufferRampa(ctx: BaseAudioContext, subir: boolean) {
  const n = Math.round(VENTANA * ctx.sampleRate);
  const b = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = subir ? (n - i) / n : i / n;
  return b;
}

function bufferFundido(ctx: BaseAudioContext) {
  const n = Math.round(VENTANA * ctx.sampleRate);
  const f = Math.round(FUNDIDO * ctx.sampleRate);
  const b = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) {
    if (i < f) d[i] = Math.sqrt(i / f);
    else if (i >= n - f) d[i] = Math.sqrt(1 - (i - (n - f)) / f);
    else d[i] = 1;
  }
  return b;
}

function crearCambioTono(ctx: BaseAudioContext, semitonos: number, inicio: number) {
  const entrada = ctx.createGain();
  const salida = ctx.createGain();
  if (Math.abs(semitonos) < 0.05) {
    entrada.connect(salida);
    return { entrada, salida, fuentes: [] as AudioScheduledSourceNode[] };
  }
  const razon = Math.pow(2, semitonos / 12);
  const subir = razon > 1;
  // La pendiente del retardo define la razón de tono: razón = 1 ± pendiente.
  const profundidad = Math.abs(razon - 1) * VENTANA;

  const rampa = bufferRampa(ctx, subir);
  const fundido = bufferFundido(ctx);
  const fuentes: AudioScheduledSourceNode[] = [];
  const t2 = inicio + VENTANA - FUNDIDO;

  for (const t of [inicio, t2]) {
    const mod = ctx.createBufferSource();
    mod.buffer = rampa;
    mod.loop = true;
    const prof = ctx.createGain();
    prof.gain.value = profundidad;
    const retardo = ctx.createDelay(1);
    retardo.delayTime.value = 0;
    mod.connect(prof).connect(retardo.delayTime);

    const fade = ctx.createBufferSource();
    fade.buffer = fundido;
    fade.loop = true;
    const mezcla = ctx.createGain();
    mezcla.gain.value = 0;
    fade.connect(mezcla.gain);

    entrada.connect(retardo).connect(mezcla).connect(salida);
    mod.start(t);
    fade.start(t);
    fuentes.push(mod, fade);
  }
  return { entrada, salida, fuentes };
}

/* ---------- Utilidades de efectos ---------- */

function respuestaSala(ctx: BaseAudioContext, segundos = 1.6) {
  const n = Math.round(segundos * ctx.sampleRate);
  const b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
  }
  return b;
}

function curvaSaturacion(cantidad: number) {
  const n = 1024;
  const curva = new Float32Array(n);
  const k = cantidad * 40;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curva[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
  }
  return curva;
}

export interface CadenaVoz {
  entrada: GainNode;
  salida: GainNode;
  detener: () => void;
}

/** Construye la cadena de efectos en cualquier contexto de audio. */
export function crearCadenaVoz(ctx: BaseAudioContext, a: AjustesVoz): CadenaVoz {
  const fuentes: AudioScheduledSourceNode[] = [];
  const inicio = ctx.currentTime + 0.02;

  const entrada = ctx.createGain();
  const salida = ctx.createGain();

  const graves = ctx.createBiquadFilter();
  graves.type = "highpass";
  graves.frequency.value = 85;
  entrada.connect(graves);

  const tono = crearCambioTono(ctx, a.tono, inicio);
  fuentes.push(...tono.fuentes);
  graves.connect(tono.entrada);

  // Timbre: cuerpo, presencia y aire. Al subir el tono se recupera algo de cuerpo para evitar la "voz de ardilla".
  const cuerpo = ctx.createBiquadFilter();
  cuerpo.type = "lowshelf";
  cuerpo.frequency.value = 220;
  cuerpo.gain.value = -a.brillo * 3 + Math.max(0, a.tono) * 0.6;
  const caja = ctx.createBiquadFilter();
  caja.type = "peaking";
  caja.frequency.value = 450;
  caja.Q.value = 1;
  caja.gain.value = -2;
  const presencia = ctx.createBiquadFilter();
  presencia.type = "peaking";
  presencia.frequency.value = 3000;
  presencia.Q.value = 0.9;
  presencia.gain.value = 2 + a.brillo * 4;
  const aire = ctx.createBiquadFilter();
  aire.type = "highshelf";
  aire.frequency.value = 9000;
  aire.gain.value = a.brillo * 5;
  const deEss = ctx.createBiquadFilter();
  deEss.type = "peaking";
  deEss.frequency.value = 6800;
  deEss.Q.value = 3;
  deEss.gain.value = -2 - Math.max(0, a.tono) * 0.4;
  tono.salida.connect(cuerpo).connect(caja).connect(presencia).connect(aire).connect(deEss);

  // Robot: modulador de anillo mezclado con la señal limpia.
  const robotSeco = ctx.createGain();
  robotSeco.gain.value = 1 - a.robot * 0.75;
  const robotHumedo = ctx.createGain();
  robotHumedo.gain.value = 0;
  const robotNivel = ctx.createGain();
  robotNivel.gain.value = a.robot * 1.3;
  const portadora = ctx.createOscillator();
  portadora.type = "sine";
  portadora.frequency.value = 55;
  portadora.connect(robotHumedo.gain);
  deEss.connect(robotSeco);
  deEss.connect(robotHumedo).connect(robotNivel);
  const trasRobot = ctx.createGain();
  robotSeco.connect(trasRobot);
  robotNivel.connect(trasRobot);
  if (a.robot > 0) {
    portadora.start(inicio);
    fuentes.push(portadora);
  }

  // Coro: copia levemente retrasada y modulada.
  const trasCoro = ctx.createGain();
  trasRobot.connect(trasCoro);
  if (a.coro > 0) {
    for (const [base, vel] of [[0.018, 0.6], [0.027, 0.9]] as const) {
      const r = ctx.createDelay(0.1);
      r.delayTime.value = base;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = vel;
      const prof = ctx.createGain();
      prof.gain.value = 0.0025;
      lfo.connect(prof).connect(r.delayTime);
      const g = ctx.createGain();
      g.gain.value = a.coro * 0.45;
      trasRobot.connect(r).connect(g).connect(trasCoro);
      lfo.start(inicio);
      fuentes.push(lfo);
    }
  }

  // Radio: banda telefónica con saturación, mezclada según intensidad.
  const trasRadio = ctx.createGain();
  const radioSeco = ctx.createGain();
  radioSeco.gain.value = 1 - a.radio;
  trasCoro.connect(radioSeco).connect(trasRadio);
  if (a.radio > 0) {
    const pa = ctx.createBiquadFilter();
    pa.type = "highpass";
    pa.frequency.value = 350;
    const pb = ctx.createBiquadFilter();
    pb.type = "lowpass";
    pb.frequency.value = 3600;
    const sat = ctx.createWaveShaper();
    sat.curve = curvaSaturacion(0.35 + a.radio * 0.4);
    sat.oversample = "2x";
    const g = ctx.createGain();
    g.gain.value = a.radio * 0.8;
    trasCoro.connect(pa).connect(pb).connect(sat).connect(g).connect(trasRadio);
  }

  // Compresor: voz pareja y con volumen de locutor.
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -24;
  comp.knee.value = 12;
  comp.ratio.value = 4;
  comp.attack.value = 0.004;
  comp.release.value = 0.18;
  const realce = ctx.createGain();
  realce.gain.value = 1.6;
  trasRadio.connect(comp).connect(realce);

  // Sala/eco en paralelo.
  realce.connect(salida);
  if (a.eco > 0) {
    const sala = ctx.createConvolver();
    sala.buffer = respuestaSala(ctx, 0.6 + a.eco * 1.6);
    const predelay = ctx.createDelay(0.2);
    predelay.delayTime.value = 0.025;
    const g = ctx.createGain();
    g.gain.value = a.eco * 0.55;
    realce.connect(predelay).connect(sala).connect(g).connect(salida);
  }

  // Limitador final para que nunca sature.
  const limitador = ctx.createDynamicsCompressor();
  limitador.threshold.value = -2;
  limitador.knee.value = 0;
  limitador.ratio.value = 20;
  limitador.attack.value = 0.001;
  limitador.release.value = 0.05;
  const final = ctx.createGain();
  salida.connect(limitador).connect(final);

  return {
    entrada,
    salida: final,
    detener: () => {
      for (const f of fuentes) {
        try {
          f.stop();
        } catch {
          /* ya detenida */
        }
      }
    },
  };
}

/** Procesa un audio completo y devuelve el resultado (para descargar o reutilizar). */
export async function procesarAudio(original: AudioBuffer, a: AjustesVoz): Promise<AudioBuffer> {
  const cola = 0.4 + a.eco * 1.8;
  const ctx = new OfflineAudioContext(2, Math.ceil((original.duration + cola) * original.sampleRate), original.sampleRate);
  const cadena = crearCadenaVoz(ctx, a);
  const src = ctx.createBufferSource();
  src.buffer = original;
  src.connect(cadena.entrada);
  cadena.salida.connect(ctx.destination);
  src.start(0.03);
  return ctx.startRendering();
}

/** Codifica un AudioBuffer como WAV PCM de 16 bits. */
export function audioAWav(buffer: AudioBuffer): Blob {
  const canales = buffer.numberOfChannels;
  const n = buffer.length;
  const bytes = 44 + n * canales * 2;
  const vista = new DataView(new ArrayBuffer(bytes));
  const texto = (o: number, s: string) => [...s].forEach((c, i) => vista.setUint8(o + i, c.charCodeAt(0)));
  texto(0, "RIFF");
  vista.setUint32(4, bytes - 8, true);
  texto(8, "WAVE");
  texto(12, "fmt ");
  vista.setUint32(16, 16, true);
  vista.setUint16(20, 1, true);
  vista.setUint16(22, canales, true);
  vista.setUint32(24, buffer.sampleRate, true);
  vista.setUint32(28, buffer.sampleRate * canales * 2, true);
  vista.setUint16(32, canales * 2, true);
  vista.setUint16(34, 16, true);
  texto(36, "data");
  vista.setUint32(40, n * canales * 2, true);
  const datos = Array.from({ length: canales }, (_, c) => buffer.getChannelData(c));
  let o = 44;
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < canales; c++) {
      const s = Math.max(-1, Math.min(1, datos[c][i]));
      vista.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      o += 2;
    }
  }
  return new Blob([vista], { type: "audio/wav" });
}

/** Lee el volumen actual (0 a 1) de un analizador, para mover la boca de Capi. */
export function medidorVolumen(analizador: AnalyserNode) {
  const datos = new Float32Array(analizador.fftSize);
  return () => {
    analizador.getFloatTimeDomainData(datos);
    let suma = 0;
    for (let i = 0; i < datos.length; i++) suma += datos[i] * datos[i];
    const rms = Math.sqrt(suma / datos.length);
    // Umbral de silencio y escala perceptual.
    return Math.min(1, Math.max(0, (rms - 0.012) * 7));
  };
}
