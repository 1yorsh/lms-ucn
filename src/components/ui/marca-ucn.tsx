import Image from "next/image";
import { cn } from "@/lib/utils";
import { conBase } from "@/lib/ruta-base";

/**
 * Identidad institucional de la Universidad Católica del Norte.
 * Los archivos viven en /public/brand y también se usan como favicon (src/app/icon.png).
 */
export const UCN = {
  nombre: "Universidad Católica del Norte",
  unidad: "Escuela de Ingeniería · Coquimbo",
  sello: "/brand/ucn-sello.png",
  ingenieria: "/brand/ucn-ingenieria-coquimbo.png",
} as const;

// Nota: cn() es clsx (sin tailwind-merge), así que el tamaño por defecto sólo se aplica
// cuando quien llama no indica uno propio, para no dejar dos clases en conflicto.

/** Sello circular oficial de la UCN. */
export function SelloUCN({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src={conBase(UCN.sello)}
      alt={`Sello de la ${UCN.nombre}`}
      width={320}
      height={320}
      priority={priority}
      className={cn("shrink-0 select-none rounded-full", !/\bsize-/.test(className ?? "") && "size-9", className)}
      draggable={false}
    />
  );
}

/** Logotipo de la Escuela de Ingeniería UCN Coquimbo, a color o monocromo blanco para fondos oscuros. */
export function LogoIngenieria({ className, variante = "color" }: { className?: string; variante?: "color" | "blanco" }) {
  return (
    <Image
      src={conBase(UCN.ingenieria)}
      alt={`${UCN.unidad}, ${UCN.nombre}`}
      width={500}
      height={219}
      className={cn("w-auto select-none", !/\bh-/.test(className ?? "") && "h-9", variante === "blanco" && "brightness-0 invert", className)}
      draggable={false}
    />
  );
}

/** Bloque "Ofrecido por", al estilo de las fichas de curso de Coursera. */
export function OfrecidoPor({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-xl border border-line bg-white p-4", className)}>
      <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">Ofrecido por</p>
      <div className="mt-3 flex items-center gap-3">
        <SelloUCN className="size-11" />
        <div className="min-w-0 leading-tight">
          <p className="text-[13px] font-bold text-ink">{UCN.nombre}</p>
          <p className="mt-0.5 text-[11px] text-muted">{UCN.unidad}</p>
        </div>
      </div>
    </div>
  );
}
