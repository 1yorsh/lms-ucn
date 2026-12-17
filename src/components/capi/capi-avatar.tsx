"use client";

import { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Capi: el capibara guía del curso de Gestión de Capital Humano.
 * Ilustración vectorial propia (SVG), animada con CSS y requestAnimationFrame:
 * respira, parpadea, mueve las orejas y abre la boca según el volumen de la voz.
 */

export type ExpresionCapi = "feliz" | "pensativo" | "sorprendido" | "explicando";
export type GestoCapi = "ninguno" | "saluda" | "senala";

export interface CapiAvatarProps {
  /** Devuelve el volumen actual de la voz (0 a 1). Se consulta en cada cuadro para mover la boca. */
  nivelVoz?: () => number;
  /** Si no hay voz conectada, simula el habla (útil con la voz del navegador). */
  hablando?: boolean;
  expresion?: ExpresionCapi;
  gesto?: GestoCapi;
  className?: string;
  titulo?: string;
}

const CEJAS: Record<ExpresionCapi, { izq: string; der: string }> = {
  feliz: { izq: "M142 150 Q160 141 178 148", der: "M222 148 Q240 141 258 150" },
  pensativo: { izq: "M142 146 Q160 146 178 152", der: "M222 144 Q240 136 258 142" },
  sorprendido: { izq: "M142 140 Q160 128 178 138", der: "M222 138 Q240 128 258 140" },
  explicando: { izq: "M142 148 Q160 138 178 146", der: "M222 146 Q240 140 258 148" },
};

/** Boca según apertura a (0 = sonrisa cerrada, 1 = abierta del todo). */
function bocaPath(a: number) {
  const ancho = 26 + a * 6;
  const alto = 3 + a * 22;
  const x1 = 200 - ancho;
  const x2 = 200 + ancho;
  const y = 236;
  if (a < 0.06) return `M${x1} ${y} Q200 ${y + 12} ${x2} ${y}`;
  return `M${x1} ${y} Q200 ${y - 2 - a * 4} ${x2} ${y} Q${x2 - 2} ${y + alto} 200 ${y + alto + 4} Q${x1 + 2} ${y + alto} ${x1} ${y} Z`;
}

export function CapiAvatar({ nivelVoz, hablando, expresion = "feliz", gesto = "ninguno", className, titulo = "Capi, tu guía del curso" }: CapiAvatarProps) {
  const uid = useId().replace(/:/g, "");
  const bocaRef = useRef<SVGPathElement>(null);
  const lenguaRef = useRef<SVGEllipseElement>(null);
  const cabezaRef = useRef<SVGGElement>(null);
  const fuente = useRef(nivelVoz);
  const sim = useRef(hablando);
  fuente.current = nivelVoz;
  sim.current = hablando;

  useEffect(() => {
    let raf = 0;
    let suave = 0;
    const t0 = performance.now();
    const cuadro = (t: number) => {
      let objetivo = fuente.current ? fuente.current() : 0;
      if (!fuente.current && sim.current) {
        // Sílabas simuladas: mezcla de dos ondas para que no se vea mecánico.
        const s = (t - t0) / 1000;
        objetivo = Math.max(0, Math.sin(s * 11) * 0.55 + Math.sin(s * 4.3) * 0.35 + 0.1);
      }
      objetivo = Math.min(1, Math.max(0, objetivo));
      // Abre rápido y cierra un poco más lento, como una boca real.
      suave += (objetivo - suave) * (objetivo > suave ? 0.55 : 0.25);
      bocaRef.current?.setAttribute("d", bocaPath(suave));
      if (lenguaRef.current) {
        lenguaRef.current.setAttribute("ry", String(Math.max(0, suave * 7)));
        lenguaRef.current.setAttribute("cy", String(240 + suave * 16));
      }
      if (cabezaRef.current) {
        const balanceo = Math.sin((t - t0) / 900) * 1.2 + suave * 2.5;
        cabezaRef.current.setAttribute("transform", `rotate(${balanceo.toFixed(2)} 200 260)`);
      }
      raf = requestAnimationFrame(cuadro);
    };
    raf = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(raf);
  }, []);

  const ceja = CEJAS[expresion];
  const ojoGrande = expresion === "sorprendido" ? 1.15 : 1;
  const id = (n: string) => `${n}-${uid}`;

  return (
    <svg viewBox="0 0 400 500" role="img" aria-label={titulo} className={cn("capi-avatar select-none", className)}>
      <defs>
        <radialGradient id={id("pelo")} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#C8925C" />
          <stop offset="65%" stopColor="#A66F3F" />
          <stop offset="100%" stopColor="#7E5230" />
        </radialGradient>
        <radialGradient id={id("hocico")} cx="50%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#D9AE80" />
          <stop offset="100%" stopColor="#B07A48" />
        </radialGradient>
        <linearGradient id={id("chaleco")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1A6BE0" />
          <stop offset="100%" stopColor="#003E9C" />
        </linearGradient>
        <radialGradient id={id("sombra")} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("brillo")} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sombra en el piso */}
      <ellipse cx="200" cy="478" rx="120" ry="16" fill={`url(#${id("sombra")})`} className="capi-sombra" />

      <g className="capi-cuerpo">
        {/* Patas */}
        <ellipse cx="160" cy="462" rx="30" ry="14" fill="#6B4426" />
        <ellipse cx="240" cy="462" rx="30" ry="14" fill="#6B4426" />

        {/* Cuerpo con chaleco azul UCN */}
        <path d="M110 330 Q100 450 160 458 L240 458 Q300 450 290 330 Q270 280 200 278 Q130 280 110 330 Z" fill={`url(#${id("pelo")})`} />
        <path d="M118 330 Q108 445 162 452 L238 452 Q292 445 282 330 Q262 292 200 290 Q138 292 118 330 Z" fill={`url(#${id("chaleco")})`} />
        {/* Camisa y cuello */}
        <path d="M172 292 L200 340 L228 292 Q200 286 172 292 Z" fill="#F8FAFC" />
        <path d="M172 292 L190 318 L200 300 Z M228 292 L210 318 L200 300 Z" fill="#E2E8F0" />
        {/* Corbatín naranja (color de acento UCN) */}
        <path d="M188 304 L200 312 L212 304 L212 322 L200 314 L188 322 Z" fill="#F08A24" />
        <circle cx="200" cy="313" r="4" fill="#D9731A" />
        {/* Botones */}
        <circle cx="200" cy="370" r="5" fill="#0B2F73" />
        <circle cx="200" cy="400" r="5" fill="#0B2F73" />
        <circle cx="200" cy="430" r="5" fill="#0B2F73" />
        {/* Insignia */}
        <g transform="translate(244 352)">
          <circle r="15" fill="#F8FAFC" stroke="#F08A24" strokeWidth="3" />
          <text y="6" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0B2F73" fontFamily="Inter, sans-serif">U</text>
        </g>
      </g>

      {/* Brazo izquierdo (fijo, con libreta) */}
      <g className="capi-brazo-izq">
        <path d="M122 330 Q86 370 104 410" stroke="#1257C4" strokeWidth="30" strokeLinecap="round" fill="none" />
        <rect x="86" y="392" width="40" height="50" rx="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" transform="rotate(-10 106 417)" />
        <path d="M95 405 h22 M95 415 h22 M95 425 h14" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" transform="rotate(-10 106 417)" />
        <circle cx="108" cy="412" r="15" fill="#8A5A34" />
      </g>

      {/* Brazo derecho (gestos) */}
      <g className={cn("capi-brazo-der", gesto === "saluda" && "capi-saluda", gesto === "senala" && "capi-senala")}>
        <path d="M278 330 Q316 372 298 410" stroke="#1257C4" strokeWidth="30" strokeLinecap="round" fill="none" />
        <circle cx="296" cy="412" r="15" fill="#8A5A34" />
      </g>

      {/* Cabeza */}
      <g ref={cabezaRef}>
        <g className="capi-cabeza">
          {/* Orejas */}
          <g className="capi-oreja-izq">
            <ellipse cx="124" cy="96" rx="18" ry="15" fill="#8A5A34" />
            <ellipse cx="126" cy="98" rx="10" ry="7" fill="#5E3B20" />
          </g>
          <g className="capi-oreja-der">
            <ellipse cx="276" cy="96" rx="18" ry="15" fill="#8A5A34" />
            <ellipse cx="274" cy="98" rx="10" ry="7" fill="#5E3B20" />
          </g>

          {/* Cráneo: forma ancha y cuadrada típica del capibara */}
          <path d="M100 150 Q96 86 160 78 L240 78 Q304 86 300 150 L304 222 Q300 290 200 292 Q100 290 96 222 Z" fill={`url(#${id("pelo")})`} />
          {/* Mechón */}
          <path d="M186 82 Q192 56 204 70 Q210 52 220 74 Q214 84 200 84 Z" fill="#7E5230" />

          {/* Hocico grande */}
          <path d="M136 200 Q136 168 200 166 Q264 168 264 200 L262 238 Q258 276 200 278 Q142 276 138 238 Z" fill={`url(#${id("hocico")})`} />
          {/* Nariz y fosas */}
          <path d="M168 186 Q200 172 232 186 Q236 204 200 210 Q164 204 168 186 Z" fill="#4A2E1A" />
          <ellipse cx="186" cy="192" rx="7" ry="5" fill="#2A1A0E" />
          <ellipse cx="214" cy="192" rx="7" ry="5" fill="#2A1A0E" />
          <ellipse cx="192" cy="182" rx="10" ry="3" fill="#ffffff" opacity="0.25" />
          <path d="M200 210 L200 226" stroke="#4A2E1A" strokeWidth="4" strokeLinecap="round" />

          {/* Boca animada */}
          <path ref={bocaRef} d={bocaPath(0)} fill="#5B1E1E" stroke="#4A2E1A" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
          <ellipse ref={lenguaRef} cx="200" cy="240" rx="12" ry="0" fill="#E2717B" />
          {/* Dientes de roedor */}
          <rect x="192" y="234" width="16" height="9" rx="2" fill="#FFFDF5" stroke="#4A2E1A" strokeWidth="1.5" />
          <path d="M200 234 L200 243" stroke="#4A2E1A" strokeWidth="1.2" />

          {/* Mejillas */}
          <ellipse cx="132" cy="214" rx="16" ry="9" fill="#F28B82" opacity="0.45" />
          <ellipse cx="268" cy="214" rx="16" ry="9" fill="#F28B82" opacity="0.45" />

          {/* Ojos */}
          <g transform={`translate(160 160) scale(${ojoGrande}) translate(-160 -160)`}>
            <ellipse cx="160" cy="160" rx="14" ry="15" fill="#FFFFFF" />
            <circle cx={expresion === "pensativo" ? 165 : 162} cy={expresion === "pensativo" ? 155 : 161} r="9" fill="#24160C" />
            <circle cx={expresion === "pensativo" ? 168 : 165} cy={expresion === "pensativo" ? 152 : 157} r="3" fill="#FFFFFF" />
          </g>
          <g transform={`translate(240 160) scale(${ojoGrande}) translate(-240 -160)`}>
            <ellipse cx="240" cy="160" rx="14" ry="15" fill="#FFFFFF" />
            <circle cx={expresion === "pensativo" ? 245 : 238} cy={expresion === "pensativo" ? 155 : 161} r="9" fill="#24160C" />
            <circle cx={expresion === "pensativo" ? 248 : 241} cy={expresion === "pensativo" ? 152 : 157} r="3" fill="#FFFFFF" />
          </g>
          {/* Párpados (parpadeo) */}
          <g className="capi-parpados" fill="#A66F3F">
            <ellipse cx="160" cy="160" rx="16" ry="17" />
            <ellipse cx="240" cy="160" rx="16" ry="17" />
          </g>

          {/* Lentes redondos, sello del Capi original */}
          <g fill="none" stroke="#1E293B" strokeWidth="5">
            <circle cx="160" cy="160" r="26" />
            <circle cx="240" cy="160" r="26" />
            <path d="M186 158 Q200 150 214 158" />
            <path d="M134 156 L106 146 M266 156 L294 146" strokeLinecap="round" />
          </g>
          <circle cx="150" cy="150" r="9" fill={`url(#${id("brillo")})`} opacity="0.6" />
          <circle cx="230" cy="150" r="9" fill={`url(#${id("brillo")})`} opacity="0.6" />

          {/* Cejas */}
          <path d={ceja.izq} stroke="#4A2E1A" strokeWidth="6" strokeLinecap="round" fill="none" className="capi-ceja" />
          <path d={ceja.der} stroke="#4A2E1A" strokeWidth="6" strokeLinecap="round" fill="none" className="capi-ceja" />
        </g>
      </g>
    </svg>
  );
}
